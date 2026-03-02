import { NextRequest, NextResponse } from 'next/server';
import { getAllMacroEntries, addMacroEntry, deleteMacroEntry } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const days = searchParams.get('days');

    const entries = getAllMacroEntries(
      date || undefined,
      days ? parseInt(days) : undefined
    );

    return NextResponse.json(entries);
  } catch (error) {
    console.error('Macros GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch macro entries' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      date,
      meal_name,
      calories = 0,
      protein = 0,
      carbs = 0,
      fat = 0,
      serving_size = null,
      source = 'manual',
    } = body;

    if (!date || !meal_name) {
      return NextResponse.json(
        { error: 'Date and meal name are required' },
        { status: 400 }
      );
    }

    const entry = addMacroEntry(
      date,
      meal_name,
      parseFloat(String(calories)) || 0,
      parseFloat(String(protein)) || 0,
      parseFloat(String(carbs)) || 0,
      parseFloat(String(fat)) || 0,
      serving_size,
      source
    );

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error('Macros POST error:', error);
    return NextResponse.json({ error: 'Failed to save macro entry' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const success = deleteMacroEntry(parseInt(id));
    return NextResponse.json({ success });
  } catch (error) {
    console.error('Macros DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete macro entry' }, { status: 500 });
  }
}
