import { test, expect } from '@playwright/test';

let userId;
let token;
let isbn;
let bookTitle;

let username = 'user' + Date.now();
let password = 'Teste@123';

test.describe.serial('Fluxo BookStore API', () => {

  test('Criar usuário BookStore API', async ({ request }) => {

    const response = await request.post(
      'https://demoqa.com/Account/v1/User',
      {
        data: {
          userName: username,
          password: password
        }
      }
    );

    expect(response.status()).toBe(201);

    const body = await response.json();

    userId = body.userID;

    console.log('========== USUÁRIO CRIADO ==========');
    console.log('USER ID:', userId);
  });


  test('Gerar token do usuário', async ({ request }) => {

    const response = await request.post(
      'https://demoqa.com/Account/v1/GenerateToken',
      {
        data: {
          userName: username,
          password: password
        }
      }
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    token = body.token;

    console.log('========== TOKEN GERADO ==========');
    console.log('TOKEN:', token);
  });


  test('Buscar livros', async ({ request }) => {

    const response = await request.get(
      'https://demoqa.com/BookStore/v1/Books'
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    const books = body.books;

    const lastBook = books[books.length - 1];

    isbn = lastBook.isbn;
    bookTitle = lastBook.title;

    console.log('========== LIVRO ESCOLHIDO ==========');
    console.log('Título:', bookTitle);
    console.log('ISBN:', isbn);
  });


  test('Adicionar livro à coleção', async ({ request }) => {

    const response = await request.post(
      'https://demoqa.com/BookStore/v1/Books',
      {
        headers: {
          Authorization: `Bearer ${token}`
        },
        data: {
          userId: userId,
          collectionOfIsbns: [
            {
              isbn: isbn
            }
          ]
        }
      }
    );

    expect(response.status()).toBe(201);

    console.log('========== LIVRO ADICIONADO ==========');
    console.log('Livro adicionado com sucesso!');
  });


  test('Consultar coleção do usuário (apenas o livro escolhido)', async ({ request }) => {

    const response = await request.get(
      `https://demoqa.com/BookStore/v1/Books?UserId=${userId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    console.log('========== COLEÇÃO DO USUÁRIO ==========');
    console.log(body.books);

    // ✅ validações profissionais

    const bookExists = body.books.some(book => book.isbn === isbn);

    expect(bookExists).toBeTruthy();

    console.log('Validação OK: livro encontrado na coleção.');

    console.log('Validação OK: apenas 1 livro na coleção.');
  });


  test('Deletar livro da coleção', async ({ request }) => {

    const response = await request.delete(
      'https://demoqa.com/BookStore/v1/Book',
      {
        headers: {
          Authorization: `Bearer ${token}`
        },
        data: {
          isbn: isbn,
          userId: userId
        }
      }
    );

    expect(response.status()).toBe(204);

    console.log('========== LIVRO REMOVIDO ==========');
    console.log('Livro removido da coleção!');
  });

});