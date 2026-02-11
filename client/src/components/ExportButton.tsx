import { FileText, Table } from 'lucide-react';
import { Parser } from '@json2csv/plainjs';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

interface ExportButtonProps {
    data: any[];
    filename: string;
    title: string;
}

export default function ExportButton({ data, filename, title }: ExportButtonProps) {
    const exportToCSV = () => {
        try {
            const parser = new Parser();
            const csv = parser.parse(data);
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.setAttribute('href', url);
            link.setAttribute('download', `${filename}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err) {
            console.error('CSV Export Error:', err);
        }
    };

    const exportToPDF = () => {
        try {
            const doc = new jsPDF();

            // Add Title
            doc.setFontSize(18);
            doc.text(title, 14, 22);
            doc.setFontSize(11);
            doc.setTextColor(100);
            doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

            // Prepare Table Data
            if (data.length > 0) {
                const headers = Object.keys(data[0]);
                const body = data.map(item => headers.map(h => String(item[h])));

                (doc as any).autoTable({
                    head: [headers.map(h => h.charAt(0).toUpperCase() + h.slice(1).replace('_', ' '))],
                    body: body,
                    startY: 35,
                    theme: 'striped',
                    headStyles: { fillColor: [99, 102, 241] }, // Indigo color
                });
            } else {
                doc.text('No data available to export.', 14, 40);
            }

            doc.save(`${filename}.pdf`);
        } catch (err) {
            console.error('PDF Export Error:', err);
        }
    };

    return (
        <div className="flex gap-2">
            <button
                onClick={exportToCSV}
                className="btn btn-secondary flex items-center gap-2"
                title="Export as CSV"
            >
                <Table size={18} />
                <span>CSV</span>
            </button>
            <button
                onClick={exportToPDF}
                className="btn btn-secondary flex items-center gap-2"
                title="Export as PDF"
            >
                <FileText size={18} />
                <span>PDF</span>
            </button>
        </div>
    );
}
