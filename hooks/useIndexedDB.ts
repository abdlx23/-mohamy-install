
// Fix: Import `React` to resolve namespace errors for types like `React.Dispatch`.
import React, { useState, useEffect, useRef } from 'react';
import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'LawOfficeDB';
const DB_VERSION = 1;
const STORE_NAME = 'keyval';

let dbPromise: Promise<IDBPDatabase> | null = null;

const getDb = (): Promise<IDBPDatabase> => {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      },
    });
  }
  return dbPromise;
};

export function useIndexedDB<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const isInitialized = useRef(false);

  useEffect(() => {
    let isMounted = true;
    getDb().then(async (db) => {
      const value = await db.get(STORE_NAME, key);
      if (isMounted) {
        if (value === undefined) {
          setStoredValue(initialValue);
          await db.put(STORE_NAME, initialValue, key);
        } else {
          setStoredValue(value);
        }
        isInitialized.current = true;
      }
    });
    return () => { isMounted = false; };
  }, [key]);

  useEffect(() => {
    if (!isInitialized.current) {
      return;
    }
    
    getDb().then(async (db) => {
      const valueToStore =
        typeof storedValue === 'function'
          ? (storedValue as (prevState: T) => T)(storedValue)
          : storedValue;
      await db.put(STORE_NAME, valueToStore, key);
    });
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
