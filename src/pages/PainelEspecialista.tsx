import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, FileText, BarChart3, Upload } from 'lucide-react';

export default function PainelEspecialista() {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-bold">Painel do Especialista</h1>
        <p className="text-muted-foreground mt-2">
          Gerencie triagens, visualize dados e gere relatórios
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <Users className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Respostas</CardTitle>
            <CardDescription>Ver respostas dos usuários</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/especialista/testes">Acessar</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <BarChart3 className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Dashboards</CardTitle>
            <CardDescription>Visualizar dados do IBGE</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/especialista/dashboards">Acessar</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Upload className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Importar Dados</CardTitle>
            <CardDescription>Upload de planilhas IBGE</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/especialista/importar">Importar</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <FileText className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Informações</CardTitle>
            <CardDescription>Sobre autismo</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" variant="outline">
              <Link to="/">Ver Home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
