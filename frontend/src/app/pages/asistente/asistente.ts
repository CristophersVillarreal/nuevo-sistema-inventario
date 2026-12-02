import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AsistenteChat } from '../../core/asistente-chat';
import { MarkdownModule } from 'ngx-markdown';
import { Inventario } from '../../core/inventario';

@Component({
  selector: 'app-asistente',
  imports: [CommonModule, FormsModule, MarkdownModule],
  templateUrl: './asistente.html',
  styleUrl: './asistente.css',
})
export class Asistente {
  pregunta = '';
  enviando = signal(false);

  constructor(public chat: AsistenteChat, private inventario: Inventario) {}

  enviar(): void {
    const texto = this.pregunta.trim();
    const id = this.chat.chatActivoId();
    if (!texto || this.enviando() || id === null) return;

    this.pregunta = '';
    this.enviando.set(true);
    this.chat.agregarMensajeUsuario(id, texto);

    this.inventario
      .consultarAsistente(texto)
      .subscribe({
        next: (res) => {
          this.chat.agregarRespuesta(id, res.respuesta);
          this.enviando.set(false);
        },
        error: () => {
          this.chat.agregarRespuesta(id, 'No se pudo conectar con el asistente. Intenta de nuevo.');
          this.enviando.set(false);
        },
      });
  }
}
