import { GoogleGenAI, Type } from "@google/genai";
import type { CrimeIndexData } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const crimeIndexSchema = {
  type: Type.OBJECT,
  properties: {
    riskIndex: {
      type: Type.INTEGER,
      description: "A numerical crime risk index from 1 (lowest risk) to 100 (highest risk).",
    },
    riskLevel: {
      type: Type.STRING,
      enum: ['Low', 'Moderate', 'Elevated', 'High', 'Very High'],
      description: "A qualitative assessment of the risk level.",
    },
    summary: {
      type: Type.STRING,
      description: "A 2-3 sentence expert summary of the crime risk in the specified area, incorporating recent trends.",
    },
    crimeTypeBreakdown: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: {
            type: Type.STRING,
            description: "The category of crime. Provide a breakdown into 4-5 categories, including broader types like 'Property Crime' and 'Violent Crime' and also the most relevant specific types like 'Larceny-Theft' or 'Aggravated Assault'. The sum of all probabilities should be 100."
          },
          probability: {
            type: Type.NUMBER,
            description: "The percentage probability of this type of crime being a primary concern. The sum of all probabilities should be 100."
          }
        },
        required: ["type", "probability"]
      }
    },
    contributingFactors: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING
      },
      description: "A list of key factors influencing the current crime risk index, grounded in the provided data trends."
    },
    preventativeTips: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING
      },
      description: "A list of actionable safety and prevention tips for residents and visitors, relevant to the predicted crime types."
    },
    historicalData: {
      type: Type.ARRAY,
      description: "An array of the last 5 years of simulated historical crime risk data for the county. The final year should represent the current analysis year. The data should reflect realistic trends based on the provided state-wide insights.",
      items: {
        type: Type.OBJECT,
        properties: {
          year: {
            type: Type.STRING,
            description: "The year for the data point (e.g., '2020')."
          },
          riskIndex: {
            type: Type.INTEGER,
            description: "The simulated crime risk index for that year, from 1 to 100."
          }
        },
        required: ["year", "riskIndex"]
      }
    }
  },
  required: ["riskIndex", "riskLevel", "summary", "crimeTypeBreakdown", "contributingFactors", "preventativeTips", "historicalData"]
};

export const getCrimeIndex = async (county: string): Promise<CrimeIndexData> => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({length: 5}, (_, i) => currentYear - 4 + i);

  const prompt = `
    Act as a sophisticated criminological AI model named Safety Scout. Your purpose is to analyze and predict crime risk based on a proprietary machine learning algorithm.
    This algorithm has been trained on Georgia's Uniform Crime Reporting (UCR) data from 2014 through 2024. Your analysis MUST incorporate the following key trends and data points from your training data:

    **Core Training Data Insights:**
    1.  **Counties of Focus:** Your primary training data covers: Fulton, DeKalb, Cobb, Clayton, Gwinnett, City of Atlanta, Rockdale, Henry, Fayette, Richmond, Bibb, Clarke, Chatham, Dougherty, and Muscogee counties. Your analysis will be most accurate for these locations.
    2.  **Overall State Trends (2014-2024):** Total index crimes showed a general decrease from 2014 to a low point in 2020, potentially influenced by the pandemic. This was followed by a steady increase from 2021 to 2023, and a slight dip in 2024.
    3.  **Crime Composition:** Property crimes (especially Larceny-Theft and Motor Vehicle Theft) consistently constitute the vast majority of index crimes (~80-85%). Violent crimes, while fewer, have seen a notable increase in recent years, particularly Aggravated Assaults.
    4.  **Geographic Concentration:** Crime rates are significantly higher in urban and metropolitan counties. Historical data consistently shows higher crime rates per capita in counties like Muscogee, Dougherty, Bibb, Chatham, Clarke, Fulton, and DeKalb compared to more suburban or rural areas.
    5.  **Recent Data (2022-2024):** Recent years have shown a significant rise in motor vehicle theft and aggravated assaults across the state, especially in the Atlanta Metropolitan Area. Property crime remains the largest category by volume.

    **User Request:**
    The user has requested a predictive crime risk analysis for: **${county}**.

    **Task:**
    Based on your analysis of all the training data, with a strong emphasis on the trends from 2020-2024, generate a detailed crime risk profile for the specified county. This profile must include a simulated historical risk index for the past 5 years (${years.join(', ')}). The historical data should be plausible and reflect the general state-wide trends (e.g., a dip around 2020, then a rise). Provide your response in a valid JSON format that adheres to the provided schema. Do not include any markdown formatting like \`\`\`json or any explanatory text outside of the JSON structure. Your output should be a single, complete JSON object.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: crimeIndexSchema,
        temperature: 0.2,
      },
    });

    const jsonString = response.text.trim();
    const parsedData: CrimeIndexData = JSON.parse(jsonString);

    // Data validation and normalization to ensure probabilities sum to 100 for the chart
    if (parsedData.crimeTypeBreakdown && parsedData.crimeTypeBreakdown.length > 0) {
      let totalProbability = parsedData.crimeTypeBreakdown.reduce((sum, item) => sum + (item.probability || 0), 0);
      if (totalProbability > 0) {
          parsedData.crimeTypeBreakdown = parsedData.crimeTypeBreakdown.map(item => ({
              ...item,
              probability: Math.round(((item.probability || 0) / totalProbability) * 100)
          }));
      }
      // Ensure it sums to 100 exactly after rounding
      const roundedSum = parsedData.crimeTypeBreakdown.reduce((sum, item) => sum + item.probability, 0);
      const diff = 100 - roundedSum;
      if (diff !== 0 && parsedData.crimeTypeBreakdown.length > 0) {
          parsedData.crimeTypeBreakdown[0].probability += diff;
      }
    }
    
    return parsedData;
  } catch (error) {
    console.error("Error fetching or parsing crime index data:", error);
    throw new Error("Failed to generate crime analysis. The AI model may be temporarily unavailable or returned an invalid format.");
  }
};