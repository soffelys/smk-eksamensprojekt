-- Database til SMK Guide.
-- Kør hele filen i MySQL Workbench (lynet-knappen), så laves databasen, tabellerne og nogle start-data.
--
-- Databasen er normaliseret til 3 tabeller:
--   artists  – kunstnerne (hver kunstner står kun ét sted)
--   rooms    – museets rum og deres etage
--   artworks – værkerne. De peger på en kunstner og et rum med en fremmednøgle (FOREIGN KEY)

CREATE DATABASE smk_guide;
USE smk_guide;

-- Kunstnere
CREATE TABLE artists (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

-- Rum. "room_number" er nummeret fra kortet (fx '101' eller '208B') – derfor VARCHAR og ikke INT
CREATE TABLE rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_number VARCHAR(10) NOT NULL,
  level INT NOT NULL
);

-- Værker. artist_id og room_id peger på id'et i artists og rooms
CREATE TABLE artworks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  artwork_year INT,
  artist_id INT NOT NULL,
  room_id INT NOT NULL,
  FOREIGN KEY (artist_id) REFERENCES artists(id),
  FOREIGN KEY (room_id) REFERENCES rooms(id)
);

-- Start-kunstnere (får id 1, 2, 3 ... i den rækkefølge)
INSERT INTO artists (name) VALUES
  ('Hanne Varming'),
  ('Gert Nielsen'),
  ('Henrik Starcke'),
  ('Viggo Jarl'),
  ('Superflex'),
  ('Nermin Durakovic');

-- Alle rum fra kortet (rum 101 får id 1, rum 102 får id 2 osv.)
INSERT INTO rooms (room_number, level) VALUES
  ('101', 1), ('102', 1), ('103', 1), ('104', 1), ('105', 1), ('106', 1),
  ('107', 1), ('108', 1), ('109', 1), ('110', 1), ('112', 1), ('113', 1),
  ('114', 1), ('117', 1), ('201A', 2), ('201B', 2), ('201C', 2), ('201D', 2),
  ('201E', 2), ('202', 2), ('203', 2), ('204', 2), ('205', 2), ('206', 2),
  ('207', 2), ('208A', 2), ('208B', 2), ('209', 2), ('210A', 2), ('210B', 2),
  ('211A', 2), ('211B', 2), ('212', 2), ('213', 2), ('214', 2), ('215', 2),
  ('216', 2), ('217A', 2), ('217B', 2), ('217C', 2), ('217D', 2), ('217E', 2),
  ('217F', 2), ('218A', 2), ('218B', 2), ('219', 2), ('220', 2), ('221', 2),
  ('222', 2), ('223', 2), ('224', 2), ('225', 2), ('226', 2), ('227', 2),
  ('228', 2), ('229', 2), ('260', 2), ('261', 2), ('262', 2), ('263A', 2),
  ('263B', 2), ('263C', 2), ('264', 2), ('264A', 2), ('265', 2), ('266', 2),
  ('267', 2), ('268A', 2), ('268B', 2), ('269A', 2), ('269B', 2), ('270A', 2),
  ('270B', 2), ('272', 2), ('300A', 3), ('300B', 3), ('301', 3), ('301A', 3),
  ('301B', 3), ('301C', 3), ('301D', 3), ('302', 3), ('302A', 3), ('302B', 3),
  ('302C', 3);

-- Start-værker. artist_id og room_id er id'erne fra de to tabeller ovenfor
-- (room_id 1 = rum 101, room_id 77 = rum 301)
-- Superflex-titlen har " " om, fordi der står en apostrof (don't) inde i titlen
INSERT INTO artworks (title, artwork_year, artist_id, room_id) VALUES
  ('Lille kone', 1975, 1, 1),
  ('Torso', 1975, 2, 1),
  ('Ung mand', 1942, 3, 1),
  ('Ung mand med slanger', 1908, 4, 1),
  ("Foreigners, please don't leave us alone with the Danes!", 2002, 5, 77),
  ('Multiculturalists, please deal with the Danish racism and leave us foreigners alone', 2018, 6, 77);
