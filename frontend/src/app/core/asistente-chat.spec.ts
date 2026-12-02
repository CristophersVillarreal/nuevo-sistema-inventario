import { TestBed } from '@angular/core/testing';
import { AsistenteChat } from './asistente-chat';

describe('AsistenteChat', () => {
  it('crea un chat inicial y usa la primera pregunta como título', () => {
    const chat = TestBed.inject(AsistenteChat);
    const id = chat.chatActivoId()!;
    chat.agregarMensajeUsuario(id, '¿Qué productos vencen pronto?');
    chat.agregarRespuesta(id, 'Leche Gloria 400g');
    expect(chat.chatActivo()?.titulo).toBe('¿Qué productos vencen pronto?'.slice(0, 28));
    expect(chat.chatActivo()?.mensajes.length).toBe(2);
  });
});
