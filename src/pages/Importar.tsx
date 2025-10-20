import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dadosAPI } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Upload, Loader2 } from 'lucide-react';

export default function Importar() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<any[]>([]);
  const [uploaded, setUploaded] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setPreview([]);
      setUploaded(false);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast({
        title: 'Atenção',
        description: 'Selecione um arquivo antes de enviar.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      const response: any = await dadosAPI.uploadPlanilha(file);
      setPreview(response.data.preview || []);
      setUploaded(true);
      
      toast({
        title: 'Sucesso!',
        description: `Planilha enviada: ${response.data.rows_count} linhas processadas.`,
      });
    } catch (error: any) {
      toast({
        title: 'Erro ao enviar planilha',
        description: error.response?.data?.detail || 'Verifique o formato do arquivo.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Importar Planilha IBGE</CardTitle>
          <CardDescription>
            Faça upload de arquivos .xlsx com dados do IBGE. Colunas obrigatórias: regiao, indicador, valor, ano
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file">Selecionar Arquivo</Label>
            <Input
              id="file"
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
            />
          </div>

          <Button onClick={handleUpload} disabled={loading || !file}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Enviar Planilha
              </>
            )}
          </Button>

          {uploaded && (
            <div className="space-y-4 mt-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Pré-visualização (Primeiras 10 linhas)</h3>
                <Button onClick={() => navigate('/dashboards')}>
                  Ver Dashboards
                </Button>
              </div>

              {preview.length > 0 && (
                <div className="border rounded-lg overflow-auto max-h-96">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {Object.keys(preview[0]).map((key) => (
                          <TableHead key={key}>{key}</TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {preview.slice(0, 10).map((row, idx) => (
                        <TableRow key={idx}>
                          {Object.values(row).map((value: any, i) => (
                            <TableCell key={i}>{String(value)}</TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
