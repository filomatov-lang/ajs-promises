import GameSavingLoader from '../app';
import read from '../reader';
import json from '../parser';

jest.mock('../reader');
jest.mock('../parser');

describe('GameSavingLoader', () => {
  const buffer = new ArrayBuffer(8);
  const string = '{"id":9,"created":1546300800,"userInfo":{"id":1,"name":"Hitman","level":10,"points":2000}}';
  const expected = {
    id: 9,
    created: 1546300800,
    userInfo: {
      id: 1,
      name: 'Hitman',
      level: 10,
      points: 2000,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('возвращает распарсенный объект сохранения', async () => {
    read.mockResolvedValueOnce(buffer);
    json.mockResolvedValueOnce(string);

    await expect(GameSavingLoader.load()).resolves.toEqual(expected);
  });

  test('передаёт буфер из read в json', async () => {
    read.mockResolvedValueOnce(buffer);
    json.mockResolvedValueOnce(string);

    await GameSavingLoader.load();

    expect(json).toHaveBeenCalledWith(buffer);
  });

  test('вызывает read и json ровно по одному разу', async () => {
    read.mockResolvedValueOnce(buffer);
    json.mockResolvedValueOnce(string);

    await GameSavingLoader.load();

    expect(read).toHaveBeenCalledTimes(1);
    expect(json).toHaveBeenCalledTimes(1);
  });

  test('ошибка read доходит до вызывающего кода', async () => {
    read.mockRejectedValueOnce(new Error('файл не найден'));

    await expect(GameSavingLoader.load()).rejects.toThrow('файл не найден');

    expect(json).not.toHaveBeenCalled(); // цепочка прервалась
  });

  test('ошибка парсинга JSON доходит до вызывающего кода', async () => {
    read.mockResolvedValueOnce(buffer);
    json.mockResolvedValueOnce('{ битый json');

    await expect(GameSavingLoader.load()).rejects.toThrow();
  });
});
