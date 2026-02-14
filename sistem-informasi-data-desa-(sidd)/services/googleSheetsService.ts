
import { VillageData } from "../types";

/**
 * GANTI DENGAN URL WEB APP ANDA SETELAH DEPLOY DI GOOGLE APPS SCRIPT
 */
const GOOGLE_SCRIPT_URL = ''; 

export const saveVillageData = async (data: VillageData): Promise<boolean> => {
  if (!GOOGLE_SCRIPT_URL) {
    console.warn("GOOGLE_SCRIPT_URL belum diset. Menggunakan mode simulasi.");
    await new Promise(resolve => setTimeout(resolve, 1000));
    return true;
  }

  try {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      body: JSON.stringify(data),
      // No need for specific headers for GAS Web App POST usually, 
      // but standard fetch is fine.
    });
    
    const result = await response.json();
    return result.status === 'success';
  } catch (error) {
    console.error("Error saving to sheet:", error);
    return false;
  }
};

export const fetchVillageHistory = async (): Promise<VillageData[]> => {
  if (!GOOGLE_SCRIPT_URL) {
    console.warn("GOOGLE_SCRIPT_URL belum diset. Menggunakan data dummy.");
    return [
      {
        namaDesa: "Desa Makmur (Demo)",
        jumlahPenduduk: 1250,
        jumlahRumahTangga: 380,
        jumlahRemajaPutri: 160,
        jumlahAnak017: 420,
        jumlahLembagaPaud: 3,
        jumlahGuruPaud: 8,
        jumlahPemanfaatanPekarangan: 85,
        timestamp: new Date().toISOString()
      }
    ];
  }

  try {
    const response = await fetch(GOOGLE_SCRIPT_URL);
    const data = await response.json();
    return data as VillageData[];
  } catch (error) {
    console.error("Error fetching history:", error);
    return [];
  }
};
