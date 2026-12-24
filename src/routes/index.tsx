import { createFileRoute } from "@tanstack/react-router";
import { Experience } from "@/components/experience/experience";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Villa Aurea — Consegna privata · D.oltre" },
      {
        name: "description",
        content:
          "Consegna fotografica privata per Elena Conti. Editoriale Villa Aurea, studio D.OLTRE.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return <Experience />;
}
