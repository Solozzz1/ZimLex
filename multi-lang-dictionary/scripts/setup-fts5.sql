-- Create FTS5 virtual table for full-text search
CREATE VIRTUAL TABLE word_search USING fts5(
  lemma,
  translation,
  definition,
  content=''
);

-- Create triggers to maintain the FTS5 table
CREATE TRIGGER word_search_insert AFTER INSERT ON Translation BEGIN
  INSERT INTO word_search(rowid, lemma, translation, definition)
  SELECT 
    NEW.wordId,
    w.lemma,
    NEW.text,
    NEW.definition
  FROM Word w 
  WHERE w.id = NEW.wordId;
END;

CREATE TRIGGER word_search_delete AFTER DELETE ON Translation BEGIN
  DELETE FROM word_search WHERE rowid = OLD.wordId;
END;

CREATE TRIGGER word_search_update AFTER UPDATE ON Translation BEGIN
  UPDATE word_search SET
    lemma = (SELECT lemma FROM Word WHERE id = NEW.wordId),
    translation = NEW.text,
    definition = NEW.definition
  WHERE rowid = NEW.wordId;
END;

CREATE TRIGGER word_search_word_update AFTER UPDATE ON Word BEGIN
  UPDATE word_search SET lemma = NEW.lemma WHERE rowid = NEW.id;
END;
