'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getAllLessons, getLessonBySlug, getPathBySlug } from '@devforge/shared';
import { LessonWorkspace } from '@/components/LessonWorkspace';

export default function LearnLessonPage() {
  const params = useParams<{ slug: string }>();
  const lesson = getLessonBySlug(params.slug);

  if (!lesson) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Lección no encontrada</h1>
        <Link href="/paths" className="mt-4 inline-block text-sm text-brand-500 hover:underline">
          Explorar rutas disponibles
        </Link>
      </div>
    );
  }

  const path = getPathBySlug(lesson.pathSlug);
  const mod = path?.modules.find((m) => m.slug === lesson.moduleSlug);
  const all = getAllLessons();
  const idx = all.findIndex((l) => l.slug === lesson.slug);

  if (!mod) return null;

  return (
    <LessonWorkspace
      lesson={lesson}
      module={mod}
      prevLessonSlug={idx > 0 ? all[idx - 1]?.slug : undefined}
      nextLessonSlug={idx >= 0 && idx < all.length - 1 ? all[idx + 1]?.slug : undefined}
    />
  );
}
