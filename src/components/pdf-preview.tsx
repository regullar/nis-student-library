type PdfPreviewProps = {
  fileUrl: string;
  title: string;
};

export function PdfPreview({ fileUrl, title }: PdfPreviewProps) {
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-black/10 bg-ceramic px-5 py-3 text-sm font-semibold text-starbucks">PDF preview</div>
      <iframe className="h-[620px] w-full bg-white" src={fileUrl} title={title} />
    </div>
  );
}
