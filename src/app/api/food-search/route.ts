import { NextRequest, NextResponse } from 'next/server';
import { FoodSearchResult } from '@/types';

const USDA_API_KEY = process.env.USDA_API_KEY || '';
const USDA_BASE_URL = 'https://api.nal.usda.gov/fdc/v1';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ results: [] });
    }

    if (!USDA_API_KEY) {
      console.error('USDA_API_KEY is not configured');
      return NextResponse.json({ error: 'API key not configured', results: [] }, { status: 500 });
    }

    const response = await fetch(`${USDA_BASE_URL}/foods/search?api_key=${USDA_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: query.trim(),
        dataType: ['Foundation', 'SR Legacy', 'Survey (FNDDS)', 'Branded'],
        pageSize: 20,
        pageNumber: 1,
        sortBy: 'dataType.keyword',
        sortOrder: 'asc',
      }),
    });

    if (!response.ok) {
      throw new Error(`USDA API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    const results: FoodSearchResult[] = (data.foods || [])
      .map((food: any) => {
        const nutrients = food.foodNutrients || [];

        const getNutrient = (nutrientNumber: string): number => {
          const n = nutrients.find((n: any) => String(n.nutrientNumber) === nutrientNumber);
          return n ? Math.round(n.value * 10) / 10 : 0;
        };

        const calories = getNutrient('208'); // Energy (kcal)
        const protein = getNutrient('203');  // Protein
        const carbs = getNutrient('205');    // Carbohydrate
        const fat = getNutrient('204');      // Total fat

        // Build serving size string
        let serving = '100g';
        if (food.servingSize && food.servingSizeUnit) {
          serving = `${food.servingSize}${food.servingSizeUnit}`;
        } else if (food.householdServingFullText) {
          serving = food.householdServingFullText;
        }

        return {
          name: food.description || 'Unknown',
          brand: food.brandOwner || food.brandName || '',
          calories,
          protein,
          carbs,
          fat,
          serving_size: serving,
          barcode: String(food.fdcId || ''),
        };
      })
      .filter((r: FoodSearchResult) => r.calories > 0 || r.protein > 0);

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Food search error:', error);
    return NextResponse.json({ error: 'Food search failed', results: [] }, { status: 500 });
  }
}
