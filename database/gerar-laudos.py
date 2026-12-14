import json
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from xml.sax.saxutils import escape

FIXTURES = Path(__file__).resolve().parent / 'fixtures'
data = json.loads((FIXTURES / 'dados.json').read_text(encoding='utf-8'))
patients = {patient['codigo']: patient for patient in data['pacientes']}
physicians = {physician['registro']: physician for physician in data['medicos']}
styles = getSampleStyleSheet()
styles['Normal'].fontSize = 11
styles['Normal'].leading = 16
styles.add(ParagraphStyle('DataCell', parent=styles['Normal'], fontName='Helvetica-Bold'))
ink = colors.HexColor('#3C2345')
muted = colors.HexColor('#F8EEF5')

def paragraph(value, style='Normal'):
    return Paragraph(escape(value), styles[style])

def table_rows(rows):
    table = Table(rows, colWidths=[260, 220], hAlign='LEFT')
    table.setStyle(TableStyle([
        ('ROWBACKGROUNDS', (0, 0), (-1, -1), [muted, colors.white]),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('LINEBELOW', (0, 0), (-1, -1), 0.35, colors.HexColor('#DBC6D7')),
    ]))
    return table

def footer(canvas, doc):
    canvas.setStrokeColor(ink)
    canvas.line(54, 50, A4[0] - 54, 50)
    canvas.setFillColor(ink)
    canvas.setFont('Helvetica', 9)
    canvas.drawString(54, 33, 'PIC Heloise | Laudo fictício | Sem validade clínica')
    canvas.drawRightString(A4[0] - 54, 33, f'Página {doc.page}')

def build(exam):
    patient = patients[exam['paciente']]
    physician = physicians[exam['medico']]
    date = '/'.join(reversed(exam['data_exame'].split('-')))
    story = [
        paragraph('DOCUMENTO FICTÍCIO PARA TESTE', 'Heading3'),
        paragraph(exam['titulo'], 'Title'),
        Spacer(1, 12),
        paragraph(f"Paciente: {patient['nome_completo']}"),
        paragraph(f'Data do exame: {date}'),
        Spacer(1, 18),
    ]

    for heading, values in exam['secoes'].items():
        if exam['modelo'] == 'us-gemelar' and heading == 'Feto 2':
            story.extend([PageBreak(), paragraph(exam['titulo'], 'Heading2')])
        story.append(paragraph(heading, 'Heading2'))
        biometric_table = exam['modelo'] == 'us-morfologico' and heading == 'Biometria fetal'
        field_table = exam['modelo'] in ('laboratorial', 'medicamentos') and all(': ' in item for item in values)
        if biometric_table or field_table:
            separator = ' = ' if exam['modelo'] == 'us-morfologico' else ': '
            story.append(table_rows([
                [paragraph(label + separator.rstrip(), 'DataCell'), paragraph(value)]
                for label, value in (item.split(separator, 1) for item in values)
            ]))
        else:
            for item in values:
                if exam['modelo'] == 'us-doppler':
                    story.append(Paragraph(escape(item), styles['Normal'], bulletText='•'))
                else:
                    story.append(paragraph(item))
        story.append(Spacer(1, 12))

    story.extend([
        Spacer(1, 20),
        paragraph(f"Médico responsável: {exam['medico_no_documento']}", 'Heading3'),
        paragraph(f"Registro fictício: {physician['registro']}"),
    ])
    doc = SimpleDocTemplate(str(FIXTURES / f"{exam['codigo']}.pdf"), pagesize=A4, title=exam['titulo'],
                            author='PIC Heloise', leftMargin=54, rightMargin=54, topMargin=52, bottomMargin=72)
    doc.build(story, onFirstPage=footer, onLaterPages=footer)

for exam in data['exames']:
    build(exam)
