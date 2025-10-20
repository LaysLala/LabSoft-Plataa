import { useEffect, useState } from 'react';
import { testesAPI } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export default function MeusResultados() {
  const [testes, setTestes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    loadTestes();
  }, [page]);

  const loadTestes = async () => {
    setLoading(true);
    try {
      const response = await testesAPI.meusResultados(page, 10);
      setTestes(response.data.items);
      setTotal(response.data.total);
    } catch (error: any) {
      toast({
        title: 'Erro ao carregar resultados',
        description: error.response?.data?.detail || 'Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="max-w-6xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Meus Resultados de Triagem</CardTitle>
          <CardDescription>Histórico de todas as suas triagens realizadas</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : testes.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              Você ainda não realizou nenhuma triagem.
            </p>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Total "Sim"</TableHead>
                    <TableHead>Resultado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {testes.map((teste) => (
                    <TableRow key={teste.id}>
                      <TableCell>{formatDate(teste.created_at)}</TableCell>
                      <TableCell>{teste.total_sim}/8</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded text-xs ${
                          teste.resultado === 'recomendado_acompanhamento'
                            ? 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200'
                            : 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                        }`}>
                          {teste.resultado === 'recomendado_acompanhamento' 
                            ? 'Recomendado Acompanhamento' 
                            : 'Sem Recomendações'}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="flex justify-between items-center mt-4">
                <p className="text-sm text-muted-foreground">
                  Total: {total} teste(s)
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => p + 1)}
                    disabled={testes.length < 10}
                  >
                    Próxima
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
