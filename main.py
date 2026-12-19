import flet as ft
from dna_core import analyze_sequence, clean_sequence

APP_NAME = "DNA to Protein Analyzer"
SAMPLE_DNA = (
    "ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAAC"
    "GTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGGTTGGTATCAAGGTTACAAGACAGGTTTAAG"
)

def main(page: ft.Page):
    page.title = APP_NAME
    page.theme_mode = ft.ThemeMode.LIGHT
    page.bgcolor = "#F3F6FB"
    page.padding = 16
    page.scroll = ft.ScrollMode.AUTO
    report_data = {"text": ""}

    title = ft.Text("DNA Analyzer", size=27, weight=ft.FontWeight.BOLD, color="#123B70")
    subtitle = ft.Text("DNA Sequence and Protein Analysis", size=13, color="#60738B")
    dna_input = ft.TextField(
        label="Enter DNA Sequence or FASTA",
        hint_text="Example: ATGGCNTAA",
        multiline=True, min_lines=5, max_lines=9,
        border_radius=12, bgcolor=ft.Colors.WHITE, border_color="#C9D5E5"
    )
    orf_switch = ft.Switch(label="Six-frame ORF scan (complete ATG-to-stop ORFs)", value=False)
    status_text = ft.Text("Enter a DNA sequence to begin.", size=12, color="#60738B")
    result_text = ft.Text("Your analysis report will appear here.", selectable=True, size=13, color="#26364A")
    result_card = ft.Container(
        content=result_text, padding=16, bgcolor=ft.Colors.WHITE, border_radius=12,
        border=ft.Border.all(1, "#DCE4EF")
    )

    def show_status(message, error=False):
        status_text.value = message
        status_text.color = "#C62828" if error else "#19734B"
        page.update()

    def analyze_click(e):
        try:
            report = analyze_sequence(clean_sequence(dna_input.value or ""), orf_switch.value)
            report_data["text"] = report
            result_text.value = report
            show_status("Analysis completed successfully.")
        except ValueError as error:
            show_status(str(error), True)

    def load_sample(e):
        dna_input.value = SAMPLE_DNA
        analyze_click(None)

    def clear_all(e):
        dna_input.value = ""
        result_text.value = "Your analysis report will appear here."
        report_data["text"] = ""
        status_text.value = "All data cleared."
        status_text.color = "#60738B"
        page.update()

    async def copy_report(e):
        if not report_data["text"]:
            show_status("Analyze a sequence first.", True)
            return
        try:
            await ft.Clipboard().set(report_data["text"])
            show_status("Report copied to clipboard.")
        except Exception as error:
            show_status(f"Could not copy report: {error}", True)

    page.add(
        ft.Container(
            content=ft.Column([ft.Text("🧬", size=38), title, subtitle], spacing=4),
            padding=ft.Padding.only(bottom=15)
        ),
        ft.Container(
            content=ft.Column([
                ft.Text("Sequence Input", size=18, weight=ft.FontWeight.BOLD, color="#123B70"),
                dna_input, orf_switch,
                ft.Row([
                    ft.OutlinedButton("Sample DNA", icon=ft.Icons.SCIENCE, on_click=load_sample),
                    ft.OutlinedButton("Clear", icon=ft.Icons.DELETE_OUTLINE, on_click=clear_all)
                ], wrap=True),
                ft.Button(
                    "Analyze Sequence", icon=ft.Icons.ANALYTICS, on_click=analyze_click,
                    width=float("inf"), height=48,
                    style=ft.ButtonStyle(bgcolor="#1557A0", color=ft.Colors.WHITE)
                ),
                status_text
            ], spacing=14),
            padding=16, bgcolor=ft.Colors.WHITE, border_radius=14,
            border=ft.Border.all(1, "#DCE4EF")
        ),
        ft.Container(height=12),
        ft.Row([
            ft.Text("Analysis Results", size=19, weight=ft.FontWeight.BOLD, color="#123B70"),
            ft.Container(expand=True),
            ft.IconButton(icon=ft.Icons.CONTENT_COPY, tooltip="Copy Report", on_click=copy_report)
        ]),
        result_card,
        ft.Container(
            content=ft.Text("DNA to Protein Analyzer | Version 2.0", size=11,
                            color="#718096", text_align=ft.TextAlign.CENTER),
            padding=12, alignment=ft.Alignment.CENTER
        )
    )

if __name__ == "__main__":
    ft.run(main)
