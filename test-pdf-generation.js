#!/usr/bin/env node

// Test script for PDF generation edge function
import fetch from 'node-fetch';
import fs from 'fs';

const SUPABASE_URL = 'http://127.0.0.1:54321';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

// Mock report data for testing
const mockReportData = {
  id: 'test-report-1',
  report_number: 'BN-2024-TEST-001',
  inspection_date: '2024-01-15',
  inspector_name: 'Flavio Boschian',
  project: {
    name: 'Test Office Building Inspection',
    client_name: 'Test Client GmbH',
    address: 'Teststrasse 123, 8001 Zurich'
  },
  sections: [
    {
      id: 'section-1',
      wohnung: 'OFFICE-A',
      haus: '1st Floor',
      fotoreihe: '9246–9286',
      datum: '2024-01-15',
      feststellungen: 'Die kapazitive Feuchtigkeitsmessung beim Brausekopf ergab den Digitalwert von 72. Der Untergrund in diesem Bereich ist gemäss Tabelle auf Seite 12: nass.',
      bewertung: 'Immediate attention required for moisture control.',
      photos: [
        {
          id: 'photo-1',
          photo_url: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&fit=crop'
        }
      ]
    },
    {
      id: 'section-2',
      wohnung: 'OFFICE-B',
      haus: '2nd Floor',
      fotoreihe: '9287–9320',
      datum: '2024-01-15',
      feststellungen: 'Oberflächliche Risse in der Wandverkleidung festgestellt. Keine strukturellen Schäden erkennbar.',
      bewertung: 'Minor cosmetic repairs recommended.',
      photos: []
    }
  ],
  transport_claim: {
    distance_km: 45.2,
    total_cost: 226.00
  },
  comments: []
};

async function testPDFGeneration() {
  console.log('🧪 Testing PDF Generation Edge Function...\n');

  try {
    // Test 1: Basic function availability
    console.log('1. Testing function availability...');
    const healthResponse = await fetch(`${SUPABASE_URL}/functions/v1/generate-report-pdf`, {
      method: 'OPTIONS',
      headers: {
        'Authorization': `Bearer ${ANON_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (healthResponse.ok) {
      console.log('✅ Function is accessible\n');
    } else {
      throw new Error(`Function not accessible: ${healthResponse.status}`);
    }

    // Test 2: PDF generation with mock data
    console.log('2. Testing PDF generation with mock data...');
    const pdfResponse = await fetch(`${SUPABASE_URL}/functions/v1/generate-report-pdf`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ANON_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        reportId: 'test-report-1',
        language: 'en'
      })
    });

    const responseText = await pdfResponse.text();
    console.log('Response status:', pdfResponse.status);
    console.log('Response body:', responseText);

    if (pdfResponse.ok) {
      const result = JSON.parse(responseText);
      console.log('✅ PDF generation successful!');
      console.log('📄 PDF URL:', result.pdfUrl);
      console.log('📁 File name:', result.fileName);
    } else {
      console.log('❌ PDF generation failed');
      console.log('Error details:', responseText);
    }

    // Test 3: German language version
    console.log('\n3. Testing German language version...');
    const pdfResponseDE = await fetch(`${SUPABASE_URL}/functions/v1/generate-report-pdf`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ANON_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        reportId: 'test-report-1',
        language: 'de'
      })
    });

    const responseTextDE = await pdfResponseDE.text();
    console.log('Response status:', pdfResponseDE.status);

    if (pdfResponseDE.ok) {
      const result = JSON.parse(responseTextDE);
      console.log('✅ German PDF generation successful!');
      console.log('📄 PDF URL:', result.pdfUrl);
    } else {
      console.log('❌ German PDF generation failed');
      console.log('Error details:', responseTextDE);
    }

    // Test 4: Error handling with invalid data
    console.log('\n4. Testing error handling with invalid report ID...');
    const errorResponse = await fetch(`${SUPABASE_URL}/functions/v1/generate-report-pdf`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ANON_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        reportId: 'non-existent-report',
        language: 'en'
      })
    });

    const errorText = await errorResponse.text();
    if (!errorResponse.ok) {
      console.log('✅ Error handling working correctly');
      console.log('Error response:', errorText);
    } else {
      console.log('⚠️ Expected error but got success');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testPDFGeneration();
