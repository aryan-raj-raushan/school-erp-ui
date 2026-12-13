'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '@/lib/api-error';
import { listSchoolContacts, searchParentRecipients, type MessageContact } from '@/services/messages.service';

const MIN_SEARCH_LENGTH = 2;
const SEARCH_DELAY_MS = 300;

/** Whom a parent can write to. */
export function useSchoolContacts(): MessageContact[] {
  const [contacts, setContacts] = useState<MessageContact[]>([]);

  useEffect(() => {
    listSchoolContacts()
      .then(setContacts)
      .catch((err) => toast.error(errorMessage(err, 'Failed to load contacts')));
  }, []);

  return contacts;
}

/** Finds the parents a staff member can write to, as they type. */
export function useParentSearch() {
  const [search, setSearch] = useState('');
  const [found, setFound] = useState<{ term: string; contacts: MessageContact[] }>({ term: '', contacts: [] });
  const term = search.trim();
  const isSearchable = term.length >= MIN_SEARCH_LENGTH;

  useEffect(() => {
    if (!isSearchable) return;
    let active = true;
    const timer = setTimeout(() => {
      searchParentRecipients(term)
        .then((contacts) => active && setFound({ term, contacts }))
        .catch((err) => active && toast.error(errorMessage(err, 'Search failed')));
    }, SEARCH_DELAY_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [term, isSearchable]);

  return {
    search,
    setSearch,
    contacts: isSearchable ? found.contacts : [],
    isDone: isSearchable && found.term === term,
  };
}
