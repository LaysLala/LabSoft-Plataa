import { useEffect, useState } from 'react';
import { especialistaAPI } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Search } from 'lucide-react';

export default function ListaTestesEspecialista() {
  const [testes, setTestes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [emailFilter, setEmailFilter] = useState('');
  const [loginFilter, setLoginFilter] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    loadTestes();
  }, [page]);

  const loadTestes = async () => {
    setLoading(true);
    try {
      const response = await especialistaAPI.listarTestes({
        page,
        page_size: 10,
        email: emailFilter || undefined,
        login: loginFilter || undefined,
      });
      setTestes(response.data.items);
      setTotal(response.data.total);
    } catch (error: any) {
      toast({
        title: 'Erro ao carregar testes',
        description: error.response?.data?.detail || 'Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    setPage(1);
    loadTestes();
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
    <div className="max-w-6xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Respostas dos Usuários</CardTitle>
          <CardDescription>Visualize todas as triagens realizadas pelos usuários</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Filtrar por Login</Label>
              <Input
                placeholder="Login do usuário"
                value={loginFilter}
                onChange={(e) => setLoginFilter(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Filtrar por Email</Label>
              <Input
                placeholder="Email do usuário"
                value={emailFilter}
                onChange={(e) => setEmailFilter(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>&nbsp;</Label>
              <Button onClick={handleFilter} className="w-full">
                <Search className="h-4 w-4 mr-2" />
                Filtrar
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : testes.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              Nenhum teste encontrado com os filtros aplicados.
            </p>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Login</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Total "Sim"</TableHead>
                    <TableHead>Resultado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {testes.map((teste) => (
                    <TableRow key={teste.id}>
                      <TableCell className="font-medium">{teste.usuario_login}</TableCell>
                      <TableCell>{teste.usuario_email}</TableCell>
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
