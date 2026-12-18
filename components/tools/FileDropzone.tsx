"use client";

export default function FileDropzone({
  accept,
  multiple,
  labelText,
  helperText,
  onFiles,
}: {
  accept: string;
  multiple: boolean;
  labelText: string;
  helperText?: string;
  onFiles: (files: File[]) => void;
}) {
  const helper = helperText || accept.replaceAll(",", ", ");

  return (
    <label
      className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center hover:border-teal-400 hover:bg-teal-50 focus-within:border-teal-500 focus-within:bg-teal-50 focus-within:ring-2 focus-within:ring-teal-500 focus-within:ring-offset-2"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        onFiles(Array.from(event.dataTransfer.files || []));
      }}
    >
      <span className="text-sm font-black text-slate-950">{labelText}</span>
      <span className="mt-2 text-xs leading-5 text-slate-500">{helper}</span>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        onChange={(event) => {
          onFiles(Array.from(event.target.files || []));
          event.currentTarget.value = "";
        }}
      />
    </label>
  );
}
