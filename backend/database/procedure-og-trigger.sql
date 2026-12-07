-- Køres efter smk-guide.sql

USE smk_guide;

DELIMITER //

-- Henter alle værker i ét rum, fx CALL GetArtworksInRoom('101');
CREATE PROCEDURE GetArtworksInRoom(IN roomNumber VARCHAR(10))
BEGIN
  SELECT artworks.title, artworks.artwork_year, artists.name AS artist
  FROM artworks
  JOIN artists ON artworks.artist_id = artists.id
  JOIN rooms ON artworks.room_id = rooms.id
  WHERE rooms.room_number = roomNumber;
END //

-- Fjerner mellemrum før og efter navnet på en ny kunstner
CREATE TRIGGER trim_artist_name
BEFORE INSERT ON artists
FOR EACH ROW
BEGIN
  SET NEW.name = TRIM(NEW.name);
END //

DELIMITER ;
