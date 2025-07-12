import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
// Using jsPDF instead of Puppeteer for better Deno compatibility
import jsPDF from "https://esm.sh/jspdf@2.5.1"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface GeneratePDFRequest {
  reportId: string
  language: 'en' | 'de'
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    const { reportId, language }: GeneratePDFRequest = await req.json()

    let reportData;

    // Use mock data for testing
    if (reportId === 'test-report-1') {
      reportData = {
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
    } else {
      // Fetch real report data from database
      const { data: fetchedData, error: reportError } = await supabaseClient
        .from('reports')
        .select(`
          *,
          project:projects(*),
          sections:report_sections(*,
            photos:annotated_photos(*)
          ),
          transport_claim:transport_claims(*),
          comments:client_comments(*)
        `)
        .eq('id', reportId)
        .single()

      if (reportError) {
        throw reportError
      }
      reportData = fetchedData;
    }

    // Generate PDF directly from data using jsPDF
    const pdfBuffer = await generatePDFFromData(reportData, language)

    // Store PDF in Supabase Storage (or return base64 for testing)
    const fileName = `report-${reportData.report_number}-${language}.pdf`

    if (reportId === 'test-report-1') {
      // For testing, return the PDF as base64 data URL
      const base64PDF = btoa(String.fromCharCode(...pdfBuffer));
      return new Response(
        JSON.stringify({
          success: true,
          pdfUrl: `data:application/pdf;base64,${base64PDF}`,
          fileName,
          testMode: true,
          pdfSize: pdfBuffer.length
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    const { data: uploadData, error: uploadError } = await supabaseClient.storage
      .from('reports')
      .upload(fileName, pdfBuffer, {
        contentType: 'application/pdf',
        upsert: true
      })

    if (uploadError) {
      throw uploadError
    }

    // Get public URL
    const { data: urlData } = supabaseClient.storage
      .from('reports')
      .getPublicUrl(fileName)

    return new Response(
      JSON.stringify({
        success: true,
        pdfUrl: urlData.publicUrl,
        fileName
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})

async function generatePDFContent(reportData: any, language: 'en' | 'de'): Promise<string> {
  const translations = {
    en: {
      title: 'INSPECTION REPORT',
      company: 'BOKE NANO AG',
      project: 'Project',
      client: 'Client',
      address: 'Address',
      inspector: 'Inspector',
      date: 'Inspection Date',
      sections: 'Inspection Sections',
      findings: 'Findings',
      evaluation: 'Evaluation',
      photos: 'Photo Documentation',
      transport: 'Transport Claim',
      distance: 'Distance',
      cost: 'Total Cost'
    },
    de: {
      title: 'INSPEKTIONSBERICHT',
      company: 'BOKE NANO AG',
      project: 'Projekt',
      client: 'Kunde',
      address: 'Adresse',
      inspector: 'Inspektor',
      date: 'Inspektionsdatum',
      sections: 'Inspektionsbereiche',
      findings: 'Feststellungen',
      evaluation: 'Bewertung',
      photos: 'Fotodokumentation',
      transport: 'Transportkosten',
      distance: 'Entfernung',
      cost: 'Gesamtkosten'
    }
  }

  const t = translations[language]

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${t.title} - ${reportData.report_number}</title>
      <style>
        * { box-sizing: border-box; }
        body { 
          font-family: Arial, sans-serif; 
          margin: 0; 
          padding: 20px; 
          color: #333; 
          line-height: 1.4;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .header { 
          border-bottom: 3px solid #009688; 
          padding-bottom: 20px; 
          margin-bottom: 30px; 
          page-break-inside: avoid;
        }
        .company-name { color: #009688; font-size: 24px; font-weight: bold; }
        .report-title { font-size: 28px; font-weight: bold; margin: 10px 0; }
        .project-info { 
          display: grid; 
          grid-template-columns: 1fr 1fr; 
          gap: 20px; 
          margin: 30px 0;
          page-break-inside: avoid;
        }
        .info-item { margin-bottom: 10px; }
        .label { font-weight: bold; color: #666; }
        .section { 
          margin: 20px 0; 
          padding: 20px; 
          border: 1px solid #ddd; 
          border-radius: 8px;
          page-break-inside: avoid;
          break-inside: avoid;
        }
        .section-title { 
          font-size: 18px; 
          font-weight: bold; 
          color: #009688; 
          margin-bottom: 15px; 
        }
        .section-details { 
          display: grid; 
          grid-template-columns: repeat(2, 1fr); 
          gap: 15px; 
          margin-bottom: 20px; 
        }
        .photo { 
          max-width: 100%; 
          height: auto; 
          margin: 10px 0; 
          border-radius: 4px;
          page-break-inside: avoid;
        }
        .transport-claim { 
          background: #f5f5f5; 
          padding: 20px; 
          border-radius: 8px; 
          margin: 30px 0;
          page-break-inside: avoid;
        }
        .footer { 
          margin-top: 50px; 
          text-align: center; 
          color: #666; 
          font-size: 12px;
          page-break-inside: avoid;
        }
        @media print {
          body { margin: 0; }
          .section { page-break-inside: avoid; }
          .photo { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company-name">${t.company}</div>
        <div class="report-title">${t.title}</div>
        <div style="color: #666;">${reportData.report_number}</div>
      </div>

      <div class="project-info">
        <div>
          <div class="info-item">
            <span class="label">${t.project}:</span> ${reportData.project?.name || 'N/A'}
          </div>
          <div class="info-item">
            <span class="label">${t.client}:</span> ${reportData.project?.client_name || 'N/A'}
          </div>
          <div class="info-item">
            <span class="label">${t.address}:</span> ${reportData.project?.address || 'N/A'}
          </div>
        </div>
        <div>
          <div class="info-item">
            <span class="label">${t.inspector}:</span> ${reportData.inspector_name || 'N/A'}
          </div>
          <div class="info-item">
            <span class="label">${t.date}:</span> ${new Date(reportData.inspection_date).toLocaleDateString()}
          </div>
        </div>
      </div>

      <h2>${t.sections}</h2>
      ${reportData.sections.map((section: any, index: number) => `
        <div class="section">
          <div class="section-title">Section ${index + 1}</div>
          <div class="section-details">
            <div><strong>Wohnung:</strong> ${section.wohnung || '-'}</div>
            <div><strong>Haus:</strong> ${section.haus || '-'}</div>
            <div><strong>Fotoreihe:</strong> ${section.fotoreihe || '-'}</div>
            <div><strong>Datum:</strong> ${new Date(section.datum).toLocaleDateString()}</div>
          </div>
          
          <div style="margin: 20px 0;">
            <h4>${t.findings}</h4>
            <p>${section.feststellungen || '-'}</p>
          </div>
          
          <div style="margin: 20px 0;">
            <h4>${t.evaluation}</h4>
            <p>${section.bewertung || '-'}</p>
          </div>

          ${section.photos && section.photos.length > 0 ? `
            <div style="margin: 20px 0;">
              <h4>${t.photos}</h4>
              ${section.photos.map((photo: any) => `
                <img src="${photo.photo_url}" alt="Inspection Photo" class="photo" />
              `).join('')}
            </div>
          ` : ''}
        </div>
      `).join('')}

      ${reportData.transport_claim ? `
        <div class="transport-claim">
          <h3>${t.transport}</h3>
          <p><strong>${t.distance}:</strong> ${reportData.transport_claim.distance_km} km</p>
          <p><strong>${t.cost}:</strong> €${reportData.transport_claim.total_cost}</p>
        </div>
      ` : ''}

      <div class="footer">
        <p><strong>BOKE NANO AG Zweigstelle Nidwalden</strong></p>
        <p>Abteilung Expertisen Silvio D. Boschian</p>
        <p>Nelkenstrasse 2 Schürmatt 16</p>
        <p>6060 Sarnen 6362 Stansstad NW</p>
        <p style="margin-top: 20px;">Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
      </div>
    </body>
    </html>
  `
}

async function generatePDFFromData(reportData: any, language: 'en' | 'de'): Promise<Uint8Array> {
  try {
    const translations = {
      en: {
        title: 'INSPECTION REPORT',
        company: 'BOKE NANO AG',
        subtitle: 'Building Inspection Services',
        project: 'Project',
        client: 'Client',
        address: 'Address',
        inspector: 'Inspector',
        date: 'Inspection Date',
        reportNumber: 'Report Number',
        sections: 'Inspection Sections',
        findings: 'Findings',
        evaluation: 'Evaluation',
        photos: 'Photo Documentation',
        transport: 'Transport Claim',
        distance: 'Distance',
        cost: 'Total Cost',
        summary: 'Executive Summary',
        recommendations: 'Recommendations',
        apartment: 'Apartment/Unit',
        building: 'Building/Floor',
        photoSeries: 'Photo Series',
        inspectionDate: 'Date'
      },
      de: {
        title: 'INSPEKTIONSBERICHT',
        company: 'BOKE NANO AG',
        subtitle: 'Gebäudeinspektionsdienste',
        project: 'Projekt',
        client: 'Kunde',
        address: 'Adresse',
        inspector: 'Inspektor',
        date: 'Inspektionsdatum',
        reportNumber: 'Berichtsnummer',
        sections: 'Inspektionsbereiche',
        findings: 'Feststellungen',
        evaluation: 'Bewertung',
        photos: 'Fotodokumentation',
        transport: 'Transportkosten',
        distance: 'Entfernung',
        cost: 'Gesamtkosten',
        summary: 'Zusammenfassung',
        recommendations: 'Empfehlungen',
        apartment: 'Wohnung/Einheit',
        building: 'Gebäude/Stockwerk',
        photoSeries: 'Fotoreihe',
        inspectionDate: 'Datum'
      }
    }

    const t = translations[language];
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);

    // Set font
    doc.setFont('helvetica');

    // Header with company branding
    addHeader(doc, t, reportData, pageWidth, margin);

    // Project Information Section
    let yPos = addProjectInfo(doc, t, reportData, margin, contentWidth);

    // Executive Summary (if available)
    if (reportData.summary) {
      yPos = addSection(doc, t.summary, reportData.summary, yPos, margin, contentWidth, pageHeight);
    }

    // Inspection Sections
    yPos = await addInspectionSections(doc, t, reportData.sections, yPos, margin, contentWidth, pageHeight);

    // Transport claim
    if (reportData.transport_claim) {
      yPos = addTransportClaim(doc, t, reportData.transport_claim, yPos, margin, contentWidth, pageHeight);
    }

    // Add footer to all pages
    addFooter(doc, t);

    // Get PDF as Uint8Array
    const pdfOutput = doc.output('arraybuffer');
    return new Uint8Array(pdfOutput);

  } catch (error) {
    console.error('PDF generation error:', error);
    throw new Error(`Failed to generate PDF: ${error.message}`);
  }
}

// Helper function to add header with company branding
function addHeader(doc: any, t: any, reportData: any, pageWidth: number, margin: number) {
  const contentWidth = pageWidth - (margin * 2);

  // Company logo area (placeholder for future logo)
  doc.setFillColor(0, 150, 136);
  doc.rect(margin, 15, contentWidth, 3, 'F');

  // Company name
  doc.setFontSize(24);
  doc.setTextColor(0, 150, 136);
  doc.setFont('helvetica', 'bold');
  doc.text(t.company, margin, 35);

  // Subtitle
  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text(t.subtitle, margin, 45);

  // Report title
  doc.setFontSize(20);
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.text(t.title, margin, 65);

  // Report number
  doc.setFontSize(14);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text(`${t.reportNumber}: ${reportData.report_number}`, margin, 75);
}

// Helper function to add project information section
function addProjectInfo(doc: any, t: any, reportData: any, margin: number, contentWidth: number): number {
  let yPos = 95;

  // Section header
  doc.setFontSize(16);
  doc.setTextColor(0, 150, 136);
  doc.setFont('helvetica', 'bold');
  doc.text('Project Information', margin, yPos);

  // Underline
  doc.setDrawColor(0, 150, 136);
  doc.setLineWidth(0.5);
  doc.line(margin, yPos + 2, margin + 80, yPos + 2);

  yPos += 15;

  // Project details in two columns
  const leftCol = margin;
  const rightCol = margin + (contentWidth / 2);

  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'normal');

  // Left column
  doc.setFont('helvetica', 'bold');
  doc.text(`${t.project}:`, leftCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(reportData.project?.name || 'N/A', leftCol + 25, yPos);

  yPos += 8;
  doc.setFont('helvetica', 'bold');
  doc.text(`${t.client}:`, leftCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(reportData.project?.client_name || 'N/A', leftCol + 25, yPos);

  yPos += 8;
  doc.setFont('helvetica', 'bold');
  doc.text(`${t.address}:`, leftCol, yPos);
  doc.setFont('helvetica', 'normal');
  const addressLines = doc.splitTextToSize(reportData.project?.address || 'N/A', 80);
  doc.text(addressLines, leftCol + 25, yPos);

  // Right column
  yPos -= 16; // Reset to top of right column
  doc.setFont('helvetica', 'bold');
  doc.text(`${t.inspector}:`, rightCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(reportData.inspector_name || 'N/A', rightCol + 25, yPos);

  yPos += 8;
  doc.setFont('helvetica', 'bold');
  doc.text(`${t.date}:`, rightCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(new Date(reportData.inspection_date).toLocaleDateString(), rightCol + 25, yPos);

  return yPos + 20;
}

// Helper function to add a generic section with content
function addSection(doc: any, title: string, content: string, yPos: number, margin: number, contentWidth: number, pageHeight: number): number {
  // Check if we need a new page
  if (yPos > pageHeight - 60) {
    doc.addPage();
    yPos = 30;
  }

  // Section header
  doc.setFontSize(16);
  doc.setTextColor(0, 150, 136);
  doc.setFont('helvetica', 'bold');
  doc.text(title, margin, yPos);

  // Underline
  doc.setDrawColor(0, 150, 136);
  doc.setLineWidth(0.5);
  doc.line(margin, yPos + 2, margin + doc.getTextWidth(title), yPos + 2);

  yPos += 15;

  // Content
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'normal');
  const contentLines = doc.splitTextToSize(content, contentWidth);
  doc.text(contentLines, margin, yPos);

  return yPos + (contentLines.length * 6) + 15;
}

// Helper function to add inspection sections
async function addInspectionSections(doc: any, t: any, sections: any[], yPos: number, margin: number, contentWidth: number, pageHeight: number): Promise<number> {
  // Section header
  doc.setFontSize(16);
  doc.setTextColor(0, 150, 136);
  doc.setFont('helvetica', 'bold');
  doc.text(t.sections, margin, yPos);

  // Underline
  doc.setDrawColor(0, 150, 136);
  doc.setLineWidth(0.5);
  doc.line(margin, yPos + 2, margin + doc.getTextWidth(t.sections), yPos + 2);

  yPos += 20;

  for (let index = 0; index < sections.length; index++) {
    const section = sections[index];
    // Check if we need a new page
    if (yPos > pageHeight - 100) {
      doc.addPage();
      yPos = 30;
    }

    // Section number and title
    doc.setFontSize(14);
    doc.setTextColor(0, 150, 136);
    doc.setFont('helvetica', 'bold');
    doc.text(`${index + 1}. Inspection Section`, margin, yPos);
    yPos += 15;

    // Section details in a structured layout
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');

    // Create a bordered box for section details
    const boxHeight = 25;
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.rect(margin, yPos - 5, contentWidth, boxHeight);

    // Section details in grid layout
    const col1 = margin + 5;
    const col2 = margin + (contentWidth / 2) + 5;

    doc.setFont('helvetica', 'bold');
    doc.text(`${t.apartment}:`, col1, yPos + 5);
    doc.setFont('helvetica', 'normal');
    doc.text(section.wohnung || '-', col1 + 35, yPos + 5);

    doc.setFont('helvetica', 'bold');
    doc.text(`${t.building}:`, col2, yPos + 5);
    doc.setFont('helvetica', 'normal');
    doc.text(section.haus || '-', col2 + 35, yPos + 5);

    doc.setFont('helvetica', 'bold');
    doc.text(`${t.photoSeries}:`, col1, yPos + 12);
    doc.setFont('helvetica', 'normal');
    doc.text(section.fotoreihe || '-', col1 + 35, yPos + 12);

    doc.setFont('helvetica', 'bold');
    doc.text(`${t.inspectionDate}:`, col2, yPos + 12);
    doc.setFont('helvetica', 'normal');
    doc.text(new Date(section.datum).toLocaleDateString(), col2 + 35, yPos + 12);

    yPos += boxHeight + 10;

    // Findings section
    doc.setFontSize(12);
    doc.setTextColor(0, 150, 136);
    doc.setFont('helvetica', 'bold');
    doc.text(`${t.findings}:`, margin, yPos);
    yPos += 8;

    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
    const findingsLines = doc.splitTextToSize(section.feststellungen || '-', contentWidth - 10);
    doc.text(findingsLines, margin + 5, yPos);
    yPos += findingsLines.length * 5 + 10;

    // Evaluation section
    doc.setFontSize(12);
    doc.setTextColor(0, 150, 136);
    doc.setFont('helvetica', 'bold');
    doc.text(`${t.evaluation}:`, margin, yPos);
    yPos += 8;

    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
    const evaluationLines = doc.splitTextToSize(section.bewertung || '-', contentWidth - 10);
    doc.text(evaluationLines, margin + 5, yPos);
    yPos += evaluationLines.length * 5 + 15;

    // Photos section
    if (section.photos && section.photos.length > 0) {
      yPos = await addPhotosToSection(doc, t, section.photos, yPos, margin, contentWidth, pageHeight);
    }

    yPos += 10; // Extra spacing between sections
  }

  return yPos;
}

// Helper function to add transport claim section
function addTransportClaim(doc: any, t: any, transportClaim: any, yPos: number, margin: number, contentWidth: number, pageHeight: number): number {
  // Check if we need a new page
  if (yPos > pageHeight - 80) {
    doc.addPage();
    yPos = 30;
  }

  // Section header
  doc.setFontSize(16);
  doc.setTextColor(0, 150, 136);
  doc.setFont('helvetica', 'bold');
  doc.text(t.transport, margin, yPos);

  // Underline
  doc.setDrawColor(0, 150, 136);
  doc.setLineWidth(0.5);
  doc.line(margin, yPos + 2, margin + doc.getTextWidth(t.transport), yPos + 2);

  yPos += 20;

  // Transport details in a bordered box
  const boxHeight = 20;
  doc.setFillColor(245, 245, 245);
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.rect(margin, yPos - 5, contentWidth, boxHeight, 'FD');

  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'normal');

  const col1 = margin + 10;
  const col2 = margin + (contentWidth / 2) + 10;

  doc.setFont('helvetica', 'bold');
  doc.text(`${t.distance}:`, col1, yPos + 5);
  doc.setFont('helvetica', 'normal');
  doc.text(`${transportClaim.distance_km} km`, col1 + 30, yPos + 5);

  doc.setFont('helvetica', 'bold');
  doc.text(`${t.cost}:`, col2, yPos + 5);
  doc.setFont('helvetica', 'normal');
  doc.text(`€${transportClaim.total_cost}`, col2 + 30, yPos + 5);

  return yPos + boxHeight + 15;
}

// Helper function to add photos to a section
async function addPhotosToSection(doc: any, t: any, photos: any[], yPos: number, margin: number, contentWidth: number, pageHeight: number): Promise<number> {
  // Photos header
  doc.setFontSize(12);
  doc.setTextColor(0, 150, 136);
  doc.setFont('helvetica', 'bold');
  doc.text(`${t.photos}:`, margin, yPos);
  yPos += 10;

  const photoWidth = 120;
  const photoHeight = 90;
  const photosPerRow = Math.floor(contentWidth / (photoWidth + 10));
  const photoSpacing = 10;

  let currentRow = 0;
  let currentCol = 0;

  for (let i = 0; i < photos.length; i++) {
    const photo = photos[i];

    // Check if we need a new page
    if (yPos + photoHeight + 30 > pageHeight - 60) {
      doc.addPage();
      yPos = 30;
      currentRow = 0;
      currentCol = 0;
    }

    // Calculate photo position
    const photoX = margin + (currentCol * (photoWidth + photoSpacing));
    const photoY = yPos;

    try {
      // Fetch and add image
      await addImageToPDF(doc, photo.photo_url, photoX, photoY, photoWidth, photoHeight);

      // Add photo caption if available
      if (photo.caption || photo.id) {
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.setFont('helvetica', 'normal');
        const caption = photo.caption || `Photo ${photo.id}`;
        const captionLines = doc.splitTextToSize(caption, photoWidth);
        doc.text(captionLines, photoX, photoY + photoHeight + 8);
      }
    } catch (error) {
      console.error(`Failed to load image ${photo.photo_url}:`, error);

      // Add placeholder for failed image
      doc.setDrawColor(200, 200, 200);
      doc.setFillColor(245, 245, 245);
      doc.rect(photoX, photoY, photoWidth, photoHeight, 'FD');

      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.setFont('helvetica', 'normal');
      doc.text('Image not available', photoX + 10, photoY + photoHeight / 2);
    }

    currentCol++;
    if (currentCol >= photosPerRow) {
      currentCol = 0;
      currentRow++;
      yPos += photoHeight + 20; // Move to next row
    }
  }

  // If we have photos in the current row, move past them
  if (currentCol > 0) {
    yPos += photoHeight + 20;
  }

  return yPos;
}

// Helper function to add image to PDF
async function addImageToPDF(doc: any, imageUrl: string, x: number, y: number, width: number, height: number): Promise<void> {
  try {
    // Fetch the image
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.status}`);
    }

    const imageBuffer = await response.arrayBuffer();
    const imageData = new Uint8Array(imageBuffer);

    // Convert to base64
    const base64String = btoa(String.fromCharCode(...imageData));

    // Determine image format from URL or content type
    const contentType = response.headers.get('content-type') || '';
    let format = 'JPEG'; // Default format

    if (contentType.includes('png') || imageUrl.toLowerCase().includes('.png')) {
      format = 'PNG';
    } else if (contentType.includes('gif') || imageUrl.toLowerCase().includes('.gif')) {
      format = 'GIF';
    }

    // Add image to PDF
    doc.addImage(`data:${contentType};base64,${base64String}`, format, x, y, width, height);
  } catch (error) {
    console.error('Error adding image to PDF:', error);
    throw error;
  }
}

// Helper function to add footer to all pages
function addFooter(doc: any, t: any) {
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    // Footer line
    doc.setDrawColor(0, 150, 136);
    doc.setLineWidth(0.5);
    doc.line(margin, pageHeight - 35, pageWidth - margin, pageHeight - 35);

    // Company information
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'normal');

    doc.text('BOKE NANO AG Zweigstelle Nidwalden', margin, pageHeight - 25);
    doc.text('Abteilung Expertisen Silvio D. Boschian', margin, pageHeight - 20);
    doc.text('Nelkenstrasse 2 Schürmatt 16, 6060 Sarnen 6362 Stansstad NW', margin, pageHeight - 15);

    // Generation info and page number
    const generatedText = `Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`;
    const pageText = `Page ${i} of ${pageCount}`;

    doc.text(generatedText, margin, pageHeight - 8);
    doc.text(pageText, pageWidth - margin - doc.getTextWidth(pageText), pageHeight - 8);
  }
}
