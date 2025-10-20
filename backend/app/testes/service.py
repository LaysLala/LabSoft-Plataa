from app.testes.schemas import RespostasTriagem

def calcular_resultado(respostas: RespostasTriagem) -> tuple[int, str, str]:
    """
    Calcula o resultado da triagem.
    Retorna: (total_sim, resultado, mensagem)
    """
    total_sim = sum([
        respostas.q1, respostas.q2, respostas.q3, respostas.q4,
        respostas.q5, respostas.q6, respostas.q7, respostas.q8
    ])
    
    if total_sim >= 5:
        resultado = "recomendado_acompanhamento"
        mensagem = (
            "Em virtude do seu resultado, seria interessante procurar orientação médica para mais explicações. "
            "Procure Psicólogos, Psiquiatras e médicos especializados em cuidados com pessoas do espectro autista. "
            "Seus dados serão utilizados para um relatório personalizado em dashboards. "
            "⚠️ Esta é uma triagem inicial e não substitui avaliação clínica profissional."
        )
    else:
        resultado = "sem_recomendacoes"
        mensagem = (
            "Sem recomendações pendentes, mas fique à vontade para conferir nosso site e trabalho :-) "
            "⚠️ Esta é uma triagem inicial e não substitui avaliação clínica profissional."
        )
    
    return total_sim, resultado, mensagem
