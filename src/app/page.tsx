import { Analyzer } from "./analyzer";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <h1 className="mb-2 text-2xl font-semibold">Plainfix</h1>
      <p className="mb-2">Paste HTML and CSS to check it with axe-core. Scripts are never run.</p>
      <p className="mb-6">
        Automated checks do not find every problem. Zero violations does not mean a page is accessible.
      </p>
      <Analyzer />
    </main>
  );
}
