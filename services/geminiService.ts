import { GoogleGenAI } from "@google/genai";
import { Coordinates, ResourceItem } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const findLocalResources = async (
  query: string,
  userLocation: Coordinates | null,
  locationOverride?: string
): Promise<{ resources: ResourceItem[]; rawText: string }> => {
  if (!apiKey) {
    return { 
      resources: [], 
      rawText: "API Key missing. Please check your configuration." 
    };
  }

  const model = "gemini-2.5-flash"; 

  // Get formatted date and time for LA context
  const now = new Date();
  const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles' };
  const timeString = now.toLocaleDateString('en-US', dateOptions);

  const systemInstruction = `
    You are a real-time resource assistant for the LA Homeless Coalition.
    The current time in Los Angeles is: ${timeString}.
    
    Your goal is to find resources (food, shelter, health) and specifically indicate if they are OPEN or CLOSED right now.

    FORMATTING RULES:
    1. Provide a helpful summary paragraph first.
    2. Then, list each place found using this EXACT format:
       "PLACE: [Name of Place] | STATUS: [Status, e.g. OPEN, CLOSED, CLOSES 5PM] | TYPE: [Category] | DESC: [Brief description with entry rules]"
    
    Example:
    PLACE: The Midnight Mission | STATUS: OPEN 24/7 | TYPE: SHELTER | DESC: Emergency shelter for men, sobriety required.

    Use the googleMaps tool to ensure the names are correct so we can link them.
  `;

  const useGps = userLocation && !locationOverride;
  const toolConfig = useGps
    ? {
        retrievalConfig: {
          latLng: {
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
          },
        },
      }
    : undefined;

  const locationContext = locationOverride 
    ? `in or near ${locationOverride}, Los Angeles`
    : (useGps ? "near the user's current location" : "in Los Angeles");

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Find places ${locationContext} related to: ${query}. prioritized by what is likely OPEN NOW at ${timeString}.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: toolConfig,
        systemInstruction,
      },
    });

    const text = response.text || "No information found.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    // Parse the text to extract structured items with Status
    const resources: ResourceItem[] = [];
    const lines = text.split('\n');
    
    // Regex to match the strict format: PLACE: ... | STATUS: ... | TYPE: ... | DESC: ...
    const itemRegex = /PLACE:\s*(.*?)\s*\|\s*STATUS:\s*(.*?)\s*\|\s*TYPE:\s*(.*?)\s*\|\s*DESC:\s*(.*)/i;

    let index = 0;
    for (const line of lines) {
      const match = line.match(itemRegex);
      if (match) {
        const name = match[1].trim();
        const status = match[2].trim();
        const typeRaw = match[3].trim().toUpperCase();
        const desc = match[4].trim();

        // Map type string to enum
        let type: ResourceItem['type'] = 'OTHER';
        if (typeRaw.includes('FOOD') || typeRaw.includes('KITCHEN')) type = 'FOOD';
        else if (typeRaw.includes('SHELTER') || typeRaw.includes('HOUSING')) type = 'SHELTER';
        else if (typeRaw.includes('HEALTH') || typeRaw.includes('MEDICAL')) type = 'HEALTH';
        else if (typeRaw.includes('PET')) type = 'PETS';

        // Find matching grounding chunk for Map URI
        // We look for a chunk where the title closely matches the name
        const matchingChunk = chunks.find(c => {
            const t = c.maps?.title?.toLowerCase();
            const n = name.toLowerCase();
            return t && (t.includes(n) || n.includes(t));
        });

        resources.push({
          id: `res-${index++}-${Date.now()}`,
          name: name,
          description: desc,
          type: type,
          openStatus: status,
          conditions: [],
          mapUri: matchingChunk?.maps?.uri || matchingChunk?.web?.uri, // Fallback to web if map missing
          address: matchingChunk?.maps?.placeId // Just for reference
        });
      }
    }

    // Fallback: If regex parsing failed (model didn't follow strict format), try to just use chunks
    if (resources.length === 0 && chunks.length > 0) {
        // ... (Existing logic fallback)
        const fallbackResources = chunks
        .filter(c => c.web?.uri || c.maps?.uri)
        .map((c, idx) => ({
             id: `res-fb-${idx}-${Date.now()}`,
             name: c.maps?.title || "Unknown Location",
             description: "See map link for details.",
             type: 'OTHER',
             conditions: [],
             mapUri: c.maps?.uri || c.web?.uri,
             openStatus: "Check Hours"
        } as ResourceItem));
        return { resources: fallbackResources, rawText: text };
    }

    return { resources, rawText: text };
  } catch (error) {
    console.error("Gemini Search Error:", error);
    throw new Error("Failed to fetch resources. Please try again.");
  }
};

export const checkEligibilityAI = async (financials: any): Promise<string> => {
  const model = "gemini-2.5-flash"; 
  
  const prompt = `
    Analyze these financial details for a Los Angeles resident and estimate eligibility for California/LA County specific benefits.
    
    User Data:
    - Monthly Income: $${financials.monthlyIncome}
    - Savings: $${financials.savings}
    - Household Size: ${financials.householdSize}
    - Homeless Status: ${financials.isHomeless}
    - Veteran: ${financials.isVeteran}
    - Disability: ${financials.hasDisability}

    Check against:
    1. CalFresh (SNAP)
    2. Medi-Cal (Income limits)
    3. General Relief (LA County)
    4. SSI/SSDI
    5. Section 8 / Coordinated Entry System

    Return a JSON array ONLY. Format:
    [
      { "program": "Program Name", "likelyEligible": true/false, "reason": "Reason based on income limit of $X", "link": "url_string" }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });
    return response.text || "[]";
  } catch (e) {
    console.error(e);
    return "[]";
  }
}