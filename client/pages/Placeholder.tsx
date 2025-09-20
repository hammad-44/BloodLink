import { Link } from "react-router-dom";

export default function Placeholder({ title }: { title: string }) {
  return (
    <div className="container py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-4 text-muted-foreground">
          This page is a placeholder. Ask to fill this section with production content.
        </p>
        <div className="mt-6">
          <Link to="/" className="underline">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
