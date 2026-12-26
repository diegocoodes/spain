import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="panel">
      <h1>Esta página ainda não está no caderno.</h1>
      <p>Volte ao plano de aulas para continuar.</p>
      <Link className="button button-primary" href="/curso">
        Abrir meu curso
      </Link>
    </div>
  );
}
