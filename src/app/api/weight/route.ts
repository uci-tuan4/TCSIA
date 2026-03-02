import { NextRequest, NextResponse } from 'next/server';
import { getAllWeightEntries, addWeightEntry, deleteWeightEntry } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const days = searchParams.get('days');
    const entries = getAllWeightEntries(days ? parseInt(days) : undefined);
    return NextResponse.json(entries);
  } catch (error) {
    console.error('Weight GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch weight entries' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { date, weight, unit = 'lbs', notes = null } = body;

    if (!date || weight === undefined) {
      return NextResponse.json({ error: 'Date and weight are required' }, { status: 400 });
    }

    const entry = addWeightEntry(date, parseFloat(weight), unit, notes);
    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error('Weight POST error:', error);
    return NextResponse.json({ error: 'Failed to save weight entry' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const success = deleteWeightEntry(parseInt(id));
    return NextResponse.json({ success });
  } catch (error) {
    console.error('Weight DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete weight entry' }, { status: 500 });
  }
}
