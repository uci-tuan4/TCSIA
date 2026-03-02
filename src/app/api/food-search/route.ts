import { NextRequest, NextResponse } from 'next/server';
import { FoodSearchResult } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ results: [] });
    }

    const response = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
        query
      )}&search_simple=1&action=process&json=1&page_size=15&fields=product_name,brands,nutriments,serving_size,code`,
      {
        headers: {
          'User-Agent': 'TCSIA/0.1.0 (Self-Improvement App)',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`OpenFoodFacts API error: ${response.status}`);
    }

    const data = await response.json();

    const results: FoodSearchResult[] = (data.products || [])
      .filter((p: any) => p.product_name && p.nutriments)
      .map((p: any) => ({
        name: p.product_name || 'Unknown',
        brand: p.brands || '',
        calories: Math.round(p.nutriments?.['energy-kcal_100g'] || p.nutriments?.['energy-kcal'] || 0),
        protein: Math.round((p.nutriments?.proteins_100g || p.nutriments?.proteins || 0) * 10) / 10,
        carbs: Math.round((p.nutriments?.carbohydrates_100g || p.nutriments?.carbohydrates || 0) * 10) / 10,
        fat: Math.round((p.nutriments?.fat_100g || p.nutriments?.fat || 0) * 10) / 10,
        serving_size: p.serving_size || '100g',
        barcode: p.code || '',
      }))
      .filter((r: FoodSearchResult) => r.calories > 0 || r.protein > 0);

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Food search error:', error);
    return NextResponse.json({ error: 'Food search failed', results: [] }, { status: 500 });
  }
}
