import Link from 'next/link';
import { notFound } from 'next/navigation';
import { course } from '@/content/course';
import { lessons } from '@/content/lessons';
import { Practice } from '@/components/practice';
export function generateStaticParams() {
  return Object.keys(lessons).map((id) => ({ id }));
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lesson = lessons[id],
    plan = course.find((p) => p.id === id);
  if (!lesson || !plan) notFound();
  return (
    <div className="practice-page">
      <Link href="/curso" className="button button-ghost">
        ← Meu curso
      </Link>
      <div className="practice-page-heading">
        <span className="eyebrow">
          AULA {String(plan.number).padStart(2, '0')} · MIS PRIMEROS PASOS
        </span>
        <h1 lang="es">{plan.title}</h1>
        <Link href={`/aula/${id}`} className="practice-reading-link">
          Consultar explicações e caderno →
        </Link>
      </div>
      <Practice lessonId={id} exercises={lesson.exercises} />
    </div>
  );
}
