import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import FieldGalleryCarousel, { type FieldPhotoItem } from "@/components/FieldGalleryCarousel";

// Mock API hooks to keep unit tests deterministic and offline-safe
vi.mock("@/hooks/useApi", () => ({
  useSiteSettings: () => ({ data: undefined }),
  useAnnouncements: () => ({ data: [], isLoading: false }),
  useParishes: () => ({ data: [], isLoading: false }),
  useTimeline: () => ({ data: [], isLoading: false }),
  useMissionAxes: () => ({ data: [], isLoading: false }),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (_key: string, fallback?: string) => fallback || _key,
    i18n: { language: "fr" },
  }),
}));

const MOCK_PHOTOS: FieldPhotoItem[] = [
  {
    id: "photo-1",
    src: "https://example.com/field-1.jpg",
    title: "Enquête terrain Bujumbura",
    caption: "Collecte digitale KoboToolbox",
    tag: "Terrain",
    date: "15 nov. 2026",
    link: "/actualites/1",
  },
  {
    id: "photo-2",
    src: "https://example.com/field-2.jpg",
    title: "Activation Marketing Gitega",
    caption: "Équipe commerciale sur place",
    tag: "Marketing",
    date: "20 nov. 2026",
    link: "/actualites/2",
  },
];

describe("FieldGalleryCarousel", () => {
  beforeEach(() => {
    class MockObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", MockObserver);
    vi.stubGlobal("ResizeObserver", MockObserver);
  });

  it("renders dynamic field photos with brand styling", () => {
    render(
      <MemoryRouter>
        <FieldGalleryCarousel photos={MOCK_PHOTOS} />
      </MemoryRouter>
    );

    expect(screen.getByText("QuickSales en action sur le terrain")).toBeInTheDocument();
    expect(screen.getByText("Enquête terrain Bujumbura")).toBeInTheDocument();
    expect(screen.getByText("Activation Marketing Gitega")).toBeInTheDocument();
    expect(screen.getByText("Défilement actif")).toBeInTheDocument();
  });

  it("pauses auto-scroll on mouse hover and resumes on mouse leave", () => {
    render(
      <MemoryRouter>
        <FieldGalleryCarousel photos={MOCK_PHOTOS} />
      </MemoryRouter>
    );

    const carouselRegion = screen.getByRole("region");
    fireEvent.mouseEnter(carouselRegion);
    expect(screen.getByText("En pause au survol")).toBeInTheDocument();

    fireEvent.mouseLeave(carouselRegion);
    expect(screen.getByText("Défilement actif")).toBeInTheDocument();
  });

  it("toggles manual pause and opens/closes the lightbox modal", () => {
    render(
      <MemoryRouter>
        <FieldGalleryCarousel photos={MOCK_PHOTOS} />
      </MemoryRouter>
    );

    const toggleBtn = screen.getByRole("button", { name: "Pause" });
    fireEvent.click(toggleBtn);
    expect(screen.getByText("En pause")).toBeInTheDocument();

    const expandBtn = screen.getByRole("button", {
      name: /Agrandir la photo: Enquête terrain Bujumbura/i,
    });
    fireEvent.click(expandBtn);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    const closeBtn = screen.getByRole("button", { name: "Fermer l'aperçu" });
    fireEvent.click(closeBtn);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders empty state when no field photos are available", () => {
    render(
      <MemoryRouter>
        <FieldGalleryCarousel photos={[]} />
      </MemoryRouter>
    );

    expect(
      screen.getByText(
        "Les photos de nos activités terrain publiées dans les actualités apparaîtront automatiquement ici."
      )
    ).toBeInTheDocument();
  });
});
