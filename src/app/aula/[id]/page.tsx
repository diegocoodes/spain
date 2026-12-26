import { notFound } from 'next/navigation';
import { course } from '@/content/course';
import { Lesson } from '@/components/lesson';
export function generateStaticParams() {
  return course.map((l) => ({ id: l.id }));
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!course.some((l) => l.id === id)) notFound();
  return <Lesson id={id} />;
}
