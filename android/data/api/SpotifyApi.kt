package com.spotify.premium.ap.data.api

import retrofit2.http.*
import com.google.gson.annotations.SerializedName

// API Response Models
data class User(
    val id: String,
    val display_name: String?,
    val external_urls: ExternalUrls,
    val followers: Followers?,
    val href: String,
    val images: List<Image>?,
    val uri: String,
    val email: String?,
    val country: String?
)

data class Player(
    val device: Device?,
    val repeat_state: String?,
    val shuffle_state: Boolean?,
    val context: Context?,
    val timestamp: Long,
    val progress_ms: Int?,
    val is_playing: Boolean,
    val item: Track?,
    val currently_playing_type: String?
)

data class Device(
    val id: String,
    val is_active: Boolean,
    val is_private_session: Boolean,
    val is_restricted: Boolean,
    val name: String,
    val type: String,
    val volume_percent: Int?
)

data class Track(
    val id: String,
    val name: String,
    val uri: String,
    val href: String,
    val external_ids: ExternalIds,
    val external_urls: ExternalUrls,
    val album: Album,
    val artists: List<Artist>,
    val available_markets: List<String>?,
    val disc_number: Int,
    val duration_ms: Int,
    val explicit: Boolean,
    val is_local: Boolean,
    val popularity: Int?,
    val preview_url: String?,
    val track_number: Int,
    val type: String
)

data class Album(
    val id: String,
    val name: String,
    val uri: String,
    val href: String,
    val external_urls: ExternalUrls,
    val images: List<Image>,
    val release_date: String,
    val release_date_precision: String,
    val total_tracks: Int,
    val type: String,
    val artists: List<Artist>?
)

data class Artist(
    val id: String,
    val name: String,
    val uri: String,
    val href: String,
    val external_urls: ExternalUrls,
    val images: List<Image>?,
    val followers: Followers?,
    val genres: List<String>?,
    val popularity: Int?,
    val type: String
)

data class Playlist(
    val id: String,
    val name: String,
    val uri: String,
    val href: String,
    val external_urls: ExternalUrls,
    val images: List<Image>?,
    val description: String?,
    val owner: User?,
    val public: Boolean?,
    val collaborative: Boolean?,
    val tracks: PlaylistTracks?,
    val type: String
)

data class PlaylistTracks(
    val href: String,
    val items: List<PlaylistItem>?,
    val limit: Int,
    val next: String?,
    val offset: Int,
    val previous: String?,
    val total: Int
)

data class PlaylistItem(
    val added_at: String,
    val added_by: User?,
    val is_local: Boolean,
    val primary_color: String?,
    val track: Track?,
    val video_thumbnail: VideoThumbnail?
)

data class SearchResults(
    val tracks: PaginatedTracks?,
    val artists: PaginatedArtists?,
    val albums: PaginatedAlbums?,
    val playlists: PaginatedPlaylists?
)

data class PaginatedTracks(
    val href: String,
    val items: List<Track>,
    val limit: Int,
    val next: String?,
    val offset: Int,
    val previous: String?,
    val total: Int
)

data class PaginatedArtists(
    val href: String,
    val items: List<Artist>,
    val limit: Int,
    val next: String?,
    val offset: Int,
    val previous: String?,
    val total: Int
)

data class PaginatedAlbums(
    val href: String,
    val items: List<Album>,
    val limit: Int,
    val next: String?,
    val offset: Int,
    val previous: String?,
    val total: Int
)

data class PaginatedPlaylists(
    val href: String,
    val items: List<Playlist>,
    val limit: Int,
    val next: String?,
    val offset: Int,
    val previous: String?,
    val total: Int
)

data class Image(
    val url: String,
    val height: Int?,
    val width: Int?
)

data class ExternalUrls(
    val spotify: String
)

data class ExternalIds(
    val isrc: String?,
    val ean: String?,
    val upc: String?
)

data class Followers(
    val href: String?,
    val total: Int
)

data class Context(
    val type: String,
    val href: String,
    val external_urls: ExternalUrls,
    val uri: String
)

data class VideoThumbnail(
    val url: String?
)

data class TokenResponse(
    val access_token: String,
    val token_type: String,
    val expires_in: Int,
    val refresh_token: String?,
    val scope: String
)

// Spotify Web API Interface
interface SpotifyApi {
    // User Profile
    @GET("/v1/me")
    suspend fun getCurrentUser(): User

    // Playback
    @GET("/v1/me/player")
    suspend fun getPlayer(): Player?

    @GET("/v1/me/player/currently-playing")
    suspend fun getCurrentlyPlaying(): Player?

    @PUT("/v1/me/player/play")
    suspend fun play(@Body body: PlayRequest? = null): Void?

    @PUT("/v1/me/player/pause")
    suspend fun pause(): Void?

    @POST("/v1/me/player/next")
    suspend fun next(@Query("device_id") deviceId: String? = null): Void?

    @POST("/v1/me/player/previous")
    suspend fun previous(@Query("device_id") deviceId: String? = null): Void?

    @PUT("/v1/me/player/seek")
    suspend fun seek(
        @Query("position_ms") positionMs: Int,
        @Query("device_id") deviceId: String? = null
    ): Void?

    @PUT("/v1/me/player/repeat")
    suspend fun setRepeatMode(
        @Query("state") state: String,
        @Query("device_id") deviceId: String? = null
    ): Void?

    @PUT("/v1/me/player/shuffle")
    suspend fun setShuffle(
        @Query("state") state: Boolean,
        @Query("device_id") deviceId: String? = null
    ): Void?

    @PUT("/v1/me/player/volume")
    suspend fun setVolume(
        @Query("volume_percent") volumePercent: Int,
        @Query("device_id") deviceId: String? = null
    ): Void?

    // Library
    @GET("/v1/me/tracks")
    suspend fun getLikedTracks(
        @Query("limit") limit: Int = 50,
        @Query("offset") offset: Int = 0
    ): PaginatedTracks

    @GET("/v1/me/tracks/contains")
    suspend fun checkSavedTracks(@Query("ids") ids: String): List<Boolean>

    @PUT("/v1/me/tracks")
    suspend fun saveTracks(@Query("ids") ids: String): Void?

    @DELETE("/v1/me/tracks")
    suspend fun removeSavedTracks(@Query("ids") ids: String): Void?

    // Playlists
    @GET("/v1/me/playlists")
    suspend fun getPlaylists(
        @Query("limit") limit: Int = 50,
        @Query("offset") offset: Int = 0
    ): PaginatedPlaylists

    @GET("/v1/playlists/{playlist_id}")
    suspend fun getPlaylist(@Path("playlist_id") playlistId: String): Playlist

    @GET("/v1/playlists/{playlist_id}/tracks")
    suspend fun getPlaylistTracks(
        @Path("playlist_id") playlistId: String,
        @Query("limit") limit: Int = 50,
        @Query("offset") offset: Int = 0
    ): PlaylistTracks

    // Search
    @GET("/v1/search")
    suspend fun search(
        @Query("q") query: String,
        @Query("type") type: String = "track,artist,album",
        @Query("limit") limit: Int = 20,
        @Query("offset") offset: Int = 0,
        @Query("market") market: String? = null
    ): SearchResults
}

data class PlayRequest(
    val context_uri: String? = null,
    val uris: List<String>? = null,
    val offset: Map<String, Any>? = null,
    val position_ms: Int? = null
)
