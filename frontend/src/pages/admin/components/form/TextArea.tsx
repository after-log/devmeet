export function TextArea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>,
) {
  return (
    <textarea
      rows={3}
      className="mt-1.75 block min-h-22.5 w-full resize-y rounded-lg border border-[#e5e5e5] bg-white px-3 py-2.5 text-sm font-normal text-[#262626] outline-offset-3 placeholder:text-neutral-600"
      {...props}
    />
  );
}
