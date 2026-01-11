import { NextResponse } from 'next/server';

export async function POST() {
  try {
    // サーバーを終了
    setTimeout(() => {
      process.exit(0);
    }, 500);

    return NextResponse.json({ message: 'Server shutting down...' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to shutdown' }, { status: 500 });
  }
}
