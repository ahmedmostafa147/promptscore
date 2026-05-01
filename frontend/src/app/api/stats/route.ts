import { NextResponse } from 'next/server';

function getBackendBaseUrl() {
  return process.env.BACKEND_URL?.trim().replace(/\/+$/, '') || '';
}

export const revalidate = 0; // Disable cache to get real stats

export async function GET() {
  const backendUrl = getBackendBaseUrl();

  if (!backendUrl) {
    return NextResponse.json(
      { error: 'BACKEND_URL is not configured' },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(`${backendUrl}/stats`, {
      method: 'GET',
      cache: 'no-store',
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Backend error (${res.status})` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: 'Could not reach backend service' },
      { status: 502 }
    );
  }
}
