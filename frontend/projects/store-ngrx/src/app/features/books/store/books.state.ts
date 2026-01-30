import { Book } from '../../../models';

export interface BookState {
  books: Book[];
  selectedBook: Book | null;
  loading: boolean;
  error: string | null;
}

export const initialBookState: BookState = {
  books: [],
  selectedBook: null,
  loading: false,
  error: null
};
