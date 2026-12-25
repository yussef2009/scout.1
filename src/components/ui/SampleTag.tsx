export interface SampleTagProps {
  label?: string
  lang?: "en" | "ar"
  className?: string
}

export function SampleTag({
  label,
  lang = "en",
  className = "",
}: SampleTagProps) {
  const defaultLabel = lang === "ar" ? "بيانات عينة" : "Sample data"
  return (
    <span className={`scot-sample-tag ${className}`.trim()}>
      {label ?? defaultLabel}
    </span>
  )
}

export default SampleTag
