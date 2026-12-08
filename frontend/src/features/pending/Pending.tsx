import { PageHeader } from "../../components/layout/PageHeader";
import { Card, EmptyState } from "../../components/ui";
export function Pending({ title }: { title: string }) {
  return (
    <>
      <PageHeader
        title={title}
        description="Este módulo forma parte de las próximas fases del proyecto."
      />
      <Card>
        <EmptyState message="Módulo pendiente de implementación." />
      </Card>
    </>
  );
}
