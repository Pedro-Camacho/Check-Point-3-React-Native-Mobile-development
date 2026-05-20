/**
 * Testes de integração — CRUD de produtos no Firebase Realtime Database.
 *
 * Estes testes criam, lêem, atualizam e excluem dados REAIS no Firebase.
 * Todos os registros têm o prefixo "[TESTE]" e são removidos no afterAll.
 *
 * Para rodar: npm test
 */

import { createProduct, getProducts, deleteProduct, updateProduct } from '../src/firebase/productService';
import { getApp, deleteApp } from 'firebase/app';

const createdIds = [];

const MOCK_LOCATION = {
  latitude: -23.55052,
  longitude: -46.633308,
};

afterAll(async () => {
  await Promise.all(createdIds.map((id) => deleteProduct(id).catch(() => {})));
  try {
    await deleteApp(getApp());
  } catch {}
});

// ---------------------------------------------------------------------------
// createProduct
// ---------------------------------------------------------------------------

describe('createProduct', () => {
  test('retorna um ID string não vazio após criar o produto', async () => {
    const id = await createProduct({
      name: '[TESTE] Produto Create',
      price: '10.00',
      barcode: '',
    });
    createdIds.push(id);

    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  test('salva produto com name, price e barcode corretos', async () => {
    const id = await createProduct({
      name: '[TESTE] Produto Campos',
      price: '49.90',
      barcode: '1234567890123',
    });
    createdIds.push(id);

    const products = await getProducts();
    const saved = products.find((p) => p.id === id);

    expect(saved.name).toBe('[TESTE] Produto Campos');
    expect(saved.price).toBe('49.90');
    expect(saved.barcode).toBe('1234567890123');
  });

  test('salva produto com localização (latitude e longitude)', async () => {
    const id = await createProduct({
      name: '[TESTE] Produto Com GPS',
      price: '25.00',
      barcode: '9876543210',
      location: MOCK_LOCATION,
    });
    createdIds.push(id);

    const products = await getProducts();
    const saved = products.find((p) => p.id === id);

    expect(saved.location).toBeDefined();
    expect(saved.location.latitude).toBe(MOCK_LOCATION.latitude);
    expect(saved.location.longitude).toBe(MOCK_LOCATION.longitude);
  });

  test('produto sem localização não tem campo location', async () => {
    const id = await createProduct({
      name: '[TESTE] Produto Sem GPS',
      price: '10.00',
      barcode: '',
    });
    createdIds.push(id);

    const products = await getProducts();
    const saved = products.find((p) => p.id === id);

    expect(saved.location).toBeUndefined();
  });

  test('cada chamada gera um ID único', async () => {
    const id1 = await createProduct({ name: '[TESTE] Único 1', price: '1.00', barcode: '' });
    const id2 = await createProduct({ name: '[TESTE] Único 2', price: '2.00', barcode: '' });
    createdIds.push(id1, id2);

    expect(id1).not.toBe(id2);
  });
});

// ---------------------------------------------------------------------------
// getProducts
// ---------------------------------------------------------------------------

describe('getProducts', () => {
  test('retorna sempre um array', async () => {
    const products = await getProducts();
    expect(Array.isArray(products)).toBe(true);
  });

  test('cada produto tem id, name e price', async () => {
    const id = await createProduct({ name: '[TESTE] Shape', price: '5.00', barcode: '' });
    createdIds.push(id);

    const products = await getProducts();
    for (const product of products) {
      expect(product).toHaveProperty('id');
      expect(product).toHaveProperty('name');
      expect(product).toHaveProperty('price');
    }
  });

  test('produto recém-criado aparece na listagem', async () => {
    const id = await createProduct({
      name: '[TESTE] Produto Listagem',
      price: '25.50',
      barcode: '7891234567890',
      location: MOCK_LOCATION,
    });
    createdIds.push(id);

    const products = await getProducts();
    const found = products.find((p) => p.id === id);

    expect(found).toBeDefined();
    expect(found.name).toBe('[TESTE] Produto Listagem');
    expect(found.price).toBe('25.50');
    expect(found.barcode).toBe('7891234567890');
    expect(found.location.latitude).toBe(MOCK_LOCATION.latitude);
    expect(found.location.longitude).toBe(MOCK_LOCATION.longitude);
  });
});

// ---------------------------------------------------------------------------
// deleteProduct
// ---------------------------------------------------------------------------

describe('deleteProduct', () => {
  test('produto excluído não aparece mais na listagem', async () => {
    const id = await createProduct({
      name: '[TESTE] Para Excluir',
      price: '5.00',
      barcode: '',
      location: MOCK_LOCATION,
    });
    createdIds.push(id);

    await deleteProduct(id);

    const products = await getProducts();
    expect(products.find((p) => p.id === id)).toBeUndefined();
  });

  test('resolve para undefined ao excluir produto existente', async () => {
    const id = await createProduct({ name: '[TESTE] Excluir Retorno', price: '5.00', barcode: '' });
    createdIds.push(id);

    await expect(deleteProduct(id)).resolves.toBeUndefined();
  });

  test('excluir o mesmo ID duas vezes não lança erro', async () => {
    const id = await createProduct({ name: '[TESTE] Excluir Duplo', price: '3.00', barcode: '' });
    createdIds.push(id);

    await deleteProduct(id);
    await expect(deleteProduct(id)).resolves.toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// updateProduct
// ---------------------------------------------------------------------------

describe('updateProduct', () => {
  test('atualiza o nome do produto', async () => {
    const id = await createProduct({ name: '[TESTE] Nome Original', price: '30.00', barcode: '' });
    createdIds.push(id);

    await updateProduct(id, { name: '[TESTE] Nome Atualizado', price: '30.00', barcode: '' });

    const products = await getProducts();
    expect(products.find((p) => p.id === id).name).toBe('[TESTE] Nome Atualizado');
  });

  test('atualiza o preço do produto', async () => {
    const id = await createProduct({ name: '[TESTE] Produto Preço', price: '10.00', barcode: '' });
    createdIds.push(id);

    await updateProduct(id, { name: '[TESTE] Produto Preço', price: '99.99', barcode: '' });

    const products = await getProducts();
    expect(products.find((p) => p.id === id).price).toBe('99.99');
  });

  test('adiciona localização a produto que não tinha', async () => {
    const id = await createProduct({ name: '[TESTE] Add GPS', price: '15.00', barcode: '' });
    createdIds.push(id);

    await updateProduct(id, {
      name: '[TESTE] Add GPS',
      price: '15.00',
      barcode: '',
      location: MOCK_LOCATION,
    });

    const products = await getProducts();
    const updated = products.find((p) => p.id === id);

    expect(updated.location).toBeDefined();
    expect(updated.location.latitude).toBe(MOCK_LOCATION.latitude);
    expect(updated.location.longitude).toBe(MOCK_LOCATION.longitude);
  });

  test('atualiza a localização de um produto', async () => {
    const novaLocalizacao = { latitude: -22.9068, longitude: -43.1729 };

    const id = await createProduct({
      name: '[TESTE] Update GPS',
      price: '20.00',
      barcode: '',
      location: MOCK_LOCATION,
    });
    createdIds.push(id);

    await updateProduct(id, {
      name: '[TESTE] Update GPS',
      price: '20.00',
      barcode: '',
      location: novaLocalizacao,
    });

    const products = await getProducts();
    const updated = products.find((p) => p.id === id);

    expect(updated.location.latitude).toBe(novaLocalizacao.latitude);
    expect(updated.location.longitude).toBe(novaLocalizacao.longitude);
  });

  test('resolve para undefined ao atualizar com sucesso', async () => {
    const id = await createProduct({ name: '[TESTE] Update Retorno', price: '1.00', barcode: '' });
    createdIds.push(id);

    await expect(
      updateProduct(id, { name: '[TESTE] Updated', price: '2.00', barcode: '', location: MOCK_LOCATION })
    ).resolves.toBeUndefined();
  });
});
