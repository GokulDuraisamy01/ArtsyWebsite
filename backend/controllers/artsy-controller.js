const axios = require("axios");
const Favorite = require("../models/favoriteModel");
const { getToken } = require("../services/artsy-auth-service");

ARTSY_BASE_URL = "https://api.artsy.net/api";

const getArtistData = async (artistId) => {
  try {
    const headers = {
      "X-XAPP-Token": await getToken(),
    };
    const artist_response = await axios.get(
      `${ARTSY_BASE_URL}/artists/${artistId}`,
      { headers: headers }
    );

    if (artist_response.status != 200) {
      res.status(artist_response.status).send({ error: artist_response.data });
    }
    const data = artist_response.data;

    const filteredData = {
      id: data.id,
      name: data.name,
      biography: data.biography,
      nationality: data.nationality,
      birthday: data.birthday,
      deathday: data.deathday,
      img_src:
        data?._links?.thumbnail?.href === "/assets/shared/missing_image.png" ||
        !data?._links?.thumbnail?.href
          ? "/artsy_logo.svg"
          : data._links.thumbnail.href,
    };

    if (filteredData.biography) {
      filteredData.biography = filteredData.biography
        .replace(/-\s+/g, "")
        .replace(//g, "–");
    }

    return filteredData;
  } catch (error) {
    console.log(error);
    return null;
  }
};

const getSimilarArtistData = async (artistId) => {
  try {
    const headers = {
      "X-XAPP-Token": await getToken(),
    };

    const similar_artists_response = await axios.get(
      `${ARTSY_BASE_URL}/artists?similar_to_artist_id=${artistId}`,
      { headers: headers }
    );

    if (similar_artists_response.status === 200) {
      const similar_artists_list =
        similar_artists_response.data._embedded.artists;
      const filtered_similar_artists_data = similar_artists_list.map(
        (item) => ({
          artist_id: item.id,
          title: item.name,
          img_src:
            item?._links?.thumbnail?.href ===
              "/assets/shared/missing_image.png" ||
            !item?._links?.thumbnail?.href
              ? "/artsy_logo.svg"
              : item._links.thumbnail.href,
        })
      );
      return filtered_similar_artists_data;
    } else {
      return [];
    }
  } catch (error) {
    console.log(error);
    return [];
  }
};

const artsyAuth = async (req, res) => {
  try {
    const token = await getToken();
    res.status(200).json({ token: token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const searchArtists = async (req, res) => {
  try {
    const headers = {
      "X-XAPP-Token": await getToken(),
    };

    const payload = {
      q: req.params.query,
      size: 10,
      type: "artist",
    };

    const response = await axios.get(`${ARTSY_BASE_URL}/search`, {
      params: payload,
      headers: headers,
    });
    if (response.status != 200) {
      res.status(response.status).send({ error: response.data });
    }

    const jsonResponse = response.data;
    const data = jsonResponse._embedded.results;

    const filteredData = data.map((item) => ({
      artist_id: item._links.self.href.split("/").pop(),
      title: item.title,
      img_src:
        item?._links?.thumbnail?.href === "/assets/shared/missing_image.png" ||
        !item?._links?.thumbnail?.href
          ? "/artsy_logo.svg"
          : item._links.thumbnail.href,
    }));

    const count = filteredData.length;

    res
      .status(200)
      .send({ count: count, data: count !== 0 ? filteredData : [] });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

const fetchArtistData = async (req, res) => {
  try {
    const artistId = req.params.id;
    const artistData = await getArtistData(artistId);

    if (!artistData) {
      return res.status(404).send({ error: "Artist not found" });
    }

    if (req.query.similar_artists) {
      const similarArtists = await getSimilarArtistData(artistId);
      artistData.similarArtists = similarArtists;
    }

    res.status(200).send(artistData);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

const fetchArtworkData = async (req, res) => {
  try {
    const headers = {
      "X-XAPP-Token": await getToken(),
    };

    const payload = {
      size: 10,
      artist_id: req.params.id,
    };

    const response = await axios.get(`${ARTSY_BASE_URL}/artworks`, {
      params: payload,
      headers: headers,
    });

    if (response.status != 200) {
      res.status(response.status).send({ error: response.data });
    }

    const jsonResponse = response.data;
    const data = jsonResponse._embedded.artworks;

    const filteredData = data.map((item) => ({
      id: item.id,
      title: item.title,
      date: item.date,
      img_src: item?._links?.thumbnail?.href,
    }));

    const count = filteredData.length;

    res
      .status(200)
      .send({ count: count, data: count !== 0 ? filteredData : [] });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

const fetchCategories = async (req, res) => {
  try {
    const headers = {
      "X-XAPP-Token": await getToken(),
    };

    const payload = {
      size: 10,
      artwork_id: req.params.artworkId,
    };

    const response = await axios.get(`${ARTSY_BASE_URL}/genes`, {
      params: payload,
      headers: headers,
    });

    if (response.status != 200) {
      res.status(response.status).send({ error: response.data });
    }

    const jsonResponse = response.data;
    const data = jsonResponse._embedded.genes;

    const filteredData = data.map((item) => ({
      id: item.id,
      name: item.name,
      img_src: item?._links?.thumbnail?.href,
      description: item.description
    }));

    const count = filteredData.length;

    res
      .status(200)
      .send({ count: count, data: count !== 0 ? filteredData : [] });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

const updateFavorites = async (req, res) => {
  const userId = req.userId;
  const { artistId } = req.params;

  try {
    const favorite = await Favorite.findOne({ userId, id: artistId });
    if (favorite) {
      await Favorite.deleteOne({ userId, id: artistId });
      return res.json({ message: "Artist Removed", isFavorite: false });
    }

    const artistData = await getArtistData(artistId);

    if (!artistData) {
      return res.status(404).send({ error: "Artist not found" });
    }

    const favoriteArtist = new Favorite({
      userId,
      id: artistId,
      name: artistData.name,
      nationality: artistData.nationality,
      birthday: artistData.birthday,
      deathday: artistData.deathday,
      img_src: artistData.img_src
    });
    await favoriteArtist.save();

    const savedFavoriteArtist = await Favorite.findOne({ userId, id: artistId });
    artistData.addedAt = savedFavoriteArtist.addedAt;

    res
      .status(201)
      .json({
        message: "Artist Added",
        isFavorite: true,
        artistData: artistData,
      });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

module.exports = {
  searchArtists,
  fetchArtistData,
  fetchArtworkData,
  fetchCategories,
  updateFavorites,
  artsyAuth,
  getArtistData,
};
