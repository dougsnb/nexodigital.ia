import { SERPER_API_KEY } from "../constants";
import { SerperResult, Lead } from "../types";

const myHeaders = new Headers();
myHeaders.append("X-API-KEY", SERPER_API_KEY);
myHeaders.append("Content-Type", "application/json");

// Helper: Normaliza URL (adiciona https:// se faltar)
const normalizeUrl = (urlStr?: string): string | undefined => {
  if (!urlStr) return undefined;
  let url = urlStr.trim();
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }
  return url;
};

// Helper: Valida URL de forma robusta
const isValidUrl = (urlStr?: string): boolean => {
  const normalized = normalizeUrl(urlStr);
  if (!normalized) return false;
  try {
    const url = new URL(normalized);
    // Deve ter um hostname com pelo menos um ponto (ex: google.com)
    return url.hostname.includes('.');
  } catch (e) {
    return false;
  }
};

// Robust Float Parser (Handles numbers, strings, and commas)
const safeFloat = (value: any): number | undefined => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
        // Handle "1.234,56" or "1234.56" standard
        const normalized = value.replace(',', '.');
        const parsed = parseFloat(normalized);
        return !isNaN(parsed) ? parsed : undefined;
    }
    return undefined;
};

// Generic search for text context
export const searchMarketData = async (query: string): Promise<string> => {
  const url = 'https://google.serper.dev/search';
  
  const raw = JSON.stringify({
    "q": query,
    "gl": "br",
    "hl": "pt-br"
  });

  const requestOptions: RequestInit = {
    method: 'POST',
    headers: myHeaders,
    body: raw,
    redirect: 'follow'
  };

  try {
    const response = await fetch(url, requestOptions);
    const result = await response.json();
    
    if (result.organic) {
      const snippets = (result as SerperResult).organic.map((item: any) => 
        `- ${item.title}: ${item.snippet}`
      ).slice(0, 5).join('\n');
      return `Resultados de pesquisa sobre "${query}":\n${snippets}`;
    }
    
    return "";
  } catch (error) {
    console.error("Serper API Error:", error);
    return "";
  }
};

// Places search optimized for MAXIMUM Volume
export const searchPlaces = async (category: string, location: string): Promise<Lead[]> => {
    const url = 'https://google.serper.dev/places';
    // Clean query
    const query = `${category} em ${location}`;

    // Helper function to fetch a specific page
    const fetchPage = async (startOffset: number) => {
        const raw = JSON.stringify({
            "q": query,
            "gl": "br",
            "hl": "pt-br",
            "num": 20,
            "start": startOffset
        });

        const requestOptions: RequestInit = {
            method: 'POST',
            headers: myHeaders,
            body: raw,
            redirect: 'follow'
        };

        try {
            const response = await fetch(url, requestOptions);
            const result = await response.json();
            return result.places || [];
        } catch (error) {
            console.error(`Error fetching offset ${startOffset}:`, error);
            return [];
        }
    };

    try {
        // Parallel requests: Fetch 5 pages (0 to 100 results)
        // This drastically reduces the chance of "few leads"
        const promises = [0, 20, 40, 60, 80].map(offset => fetchPage(offset));
        const results = await Promise.all(promises);

        // Flatten array
        const allRawPlaces = results.flat();

        // Deduplication using Map (Prioritize CID, then Title+Address)
        const uniquePlacesMap = new Map();

        allRawPlaces.forEach((place: any) => {
            // Use improved parser
            const lat = safeFloat(place.latitude);
            const lng = safeFloat(place.longitude);
            
            // Normalize URL immediately
            const normalizedSite = normalizeUrl(place.website);
            const validWebsite = isValidUrl(place.website) ? normalizedSite : undefined;
            
            // Unique Key Logic
            const uniqueKey = place.cid || `${place.title?.toLowerCase()}|${place.address?.toLowerCase()}`;

            if (!uniquePlacesMap.has(uniqueKey)) {
                uniquePlacesMap.set(uniqueKey, {
                    title: place.title,
                    address: place.address,
                    phoneNumber: place.phoneNumber,
                    website: validWebsite,
                    rating: place.rating,
                    userReviewCount: place.userReviewCount,
                    category: place.category,
                    cid: place.cid,
                    latitude: lat,
                    longitude: lng
                });
            }
        });

        return Array.from(uniquePlacesMap.values());

    } catch (error) {
        console.error("Serper Places Batch Error:", error);
        throw error;
    }
};