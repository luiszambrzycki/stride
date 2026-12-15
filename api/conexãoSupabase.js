import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pg from 'pg';
import {createClient} from "@supabase/supabase-js"

const SUPABASE_URL = "https://qfaygdznhbtyornqqbzq.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_FkCy752EfJ3YOcuXU8di-Q_X-xRNzdO";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

async function buscarProdutos() {
  const { data, error } = await supabase
    .from('corridas')
    .select('*')

  if (error) {
    console.error('Erro ao buscar:', error)
  } else {
    console.log('Dados:', data)
  }
}