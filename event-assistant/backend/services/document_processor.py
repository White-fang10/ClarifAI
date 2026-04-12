import fitz  # PyMuPDF
import docx
import openpyxl
import xlrd
import csv
import os
from typing import List, Dict, Any


class DocumentProcessor:
    def __init__(self, chunk_size: int = 400, overlap: int = 50):
        self.chunk_size = chunk_size
        self.overlap = overlap

    def extract_text(self, file_path: str, filename: str) -> str:
        ext = os.path.splitext(filename)[1].lower()
        if ext == '.pdf':
            text = ""
            doc = fitz.open(file_path)
            for page in doc:
                text += page.get_text() + "\n"
            return text
        elif ext == '.docx':
            doc = docx.Document(file_path)
            return "\n".join([para.text for para in doc.paragraphs])
        elif ext == '.txt':
            with open(file_path, "r", encoding="utf-8") as f:
                return f.read()
        elif ext == '.xlsx':
            return self._extract_xlsx(file_path)
        elif ext == '.xls':
            return self._extract_xls(file_path)
        elif ext == '.csv':
            return self._extract_csv(file_path)
        else:
            raise ValueError(f"Unsupported file extension: {ext}. Supported: PDF, DOCX, TXT, XLSX, XLS, CSV")

    def _extract_xlsx(self, file_path: str) -> str:
        """Convert every sheet of an .xlsx workbook into readable text."""
        wb = openpyxl.load_workbook(file_path, data_only=True)
        parts = []
        for sheet_name in wb.sheetnames:
            ws = wb[sheet_name]
            rows = list(ws.iter_rows(values_only=True))
            if not rows:
                continue
            parts.append(f"[Sheet: {sheet_name}]")
            parts.append(self._rows_to_text(rows))
        return "\n\n".join(parts)

    def _extract_xls(self, file_path: str) -> str:
        """Convert every sheet of a legacy .xls workbook into readable text."""
        wb = xlrd.open_workbook(file_path)
        parts = []
        for sheet in wb.sheets():
            rows = [sheet.row_values(r) for r in range(sheet.nrows)]
            if not rows:
                continue
            parts.append(f"[Sheet: {sheet.name}]")
            parts.append(self._rows_to_text(rows))
        return "\n\n".join(parts)

    def _extract_csv(self, file_path: str) -> str:
        """Convert CSV to readable text."""
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            reader = csv.reader(f)
            rows = list(reader)
        return self._rows_to_text(rows)

    def _rows_to_text(self, rows: list) -> str:
        """
        Convert a 2D list of cell values into natural-language sentences.
        The first row is treated as the header. Each subsequent row is rendered
        as 'Header1: Value1 | Header2: Value2 | ...' so embeddings capture
        both the field name and value for semantic relevance.
        """
        if not rows:
            return ""

        # Clean cells – convert None/empty to ""
        def clean(v):
            if v is None:
                return ""
            return str(v).strip()

        header = [clean(c) for c in rows[0]]
        lines = []

        # If there's only one row (just a header), emit it as-is
        if len(rows) == 1:
            lines.append(" | ".join(c for c in header if c))
            return "\n".join(lines)

        for row in rows[1:]:
            cells = [clean(c) for c in row]
            # Skip completely empty rows
            if not any(cells):
                continue
            # Pair headers with values
            pairs = []
            for h, v in zip(header, cells):
                if v:  # only include non-empty values
                    label = f"{h}: {v}" if h else v
                    pairs.append(label)
            if pairs:
                lines.append(" | ".join(pairs))

        return "\n".join(lines)

    def chunk_text(self, text: str, source_name: str) -> List[Dict[str, Any]]:
        """Split text into overlapping word-count chunks."""
        words = text.split()
        chunks = []

        i = 0
        while i < len(words):
            chunk_words = words[i:i + self.chunk_size]
            chunk_text = " ".join(chunk_words)
            chunks.append({
                "text": chunk_text,
                "source": source_name
            })
            i += self.chunk_size - self.overlap

        return chunks


processor_instance = DocumentProcessor()


def get_document_processor():
    return processor_instance
