export default function Logo({ size = 34, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d="M24 5c10.5 0 19 8 19 18.2V43h-8.6v-3.7A18.6 18.6 0 0 1 24 41.4C13.5 41.4 5 33.4 5 23.2S13.5 5 24 5Zm0 9.4a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z" />
      <path fill="currentColor" d="M8 36l-3.5 8 9-3.2z" />
    </svg>
  );
}
