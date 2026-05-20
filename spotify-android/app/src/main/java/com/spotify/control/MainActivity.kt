package com.spotify.control

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            SpotifyControlTheme {
                MainScreen()
            }
        }
    }
}

@Composable
fun MainScreen(viewModel: SpotifyViewModel = viewModel()) {
    val uiState by viewModel.uiState.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    Scaffold(
        snackbarHost = { SnackbarHost(snackbarHostState) },
        containerColor = Color.Transparent
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    brush = Brush.verticalGradient(
                        colors = listOf(
                            Color(0xFF0F0F0F),
                            Color(0xFF1a1a1a)
                        )
                    )
                )
        ) {
            when {
                uiState.isLoading -> LoadingScreen()
                uiState.isAuthenticated -> PlayerScreen(
                    paddingValues = paddingValues,
                    viewModel = viewModel
                )
                else -> LoginScreen(
                    onLogin = { clientId ->
                        scope.launch {
                            viewModel.authenticate(clientId)
                        }
                    }
                )
            }
        }
    }
}

@Composable
fun LoadingScreen() {
    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            CircularProgressIndicator(
                modifier = Modifier.size(48.dp),
                color = Color(0xFF1DB954)
            )
            Spacer(modifier = Modifier.height(16.dp))
            Text(
                "Loading...",
                color = Color.White,
                fontSize = 16.sp
            )
        }
    }
}

@Composable
fun LoginScreen(onLogin: (String) -> Unit) {
    var clientId by remember { mutableStateOf("") }
    
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        // Spotify logo
        Text(
            "♪",
            fontSize = 72.sp,
            color = Color(0xFF1DB954),
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(24.dp)
        )

        Text(
            "Spotify Control Center",
            fontSize = 28.sp,
            fontWeight = FontWeight.Bold,
            color = Color.White,
            modifier = Modifier.padding(bottom = 8.dp)
        )

        Text(
            "Premium A+ Music Control",
            fontSize = 14.sp,
            color = Color(0xFFB3B3B3),
            modifier = Modifier.padding(bottom = 32.dp)
        )

        // Client ID input
        OutlinedTextField(
            value = clientId,
            onValueChange = { clientId = it },
            label = { Text("Spotify Client ID") },
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 8.dp),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = Color(0xFF1DB954),
                focusedLabelColor = Color(0xFF1DB954),
                unfocusedBorderColor = Color(0xFF404040)
            )
        )

        Spacer(modifier = Modifier.height(24.dp))

        Button(
            onClick = { onLogin(clientId) },
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = Color(0xFF1DB954)
            ),
            enabled = clientId.isNotEmpty()
        ) {
            Text("Connect with Spotify", fontSize = 16.sp)
        }

        TextButton(
            onClick = { /* Setup guide */ },
            modifier = Modifier.padding(top = 16.dp)
        ) {
            Text("How to set up?", color = Color(0xFF1DB954))
        }
    }
}

@Composable
fun PlayerScreen(
    paddingValues: PaddingValues,
    viewModel: SpotifyViewModel
) {
    val playbackState by viewModel.playbackState.collectAsState()
    var selectedTab by remember { mutableStateOf(0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(paddingValues)
    ) {
        // Header
        PlayerHeader(viewModel)

        // Tab bar
        TabRow(
            selectedTabIndex = selectedTab,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp)
                .padding(top = 8.dp),
            containerColor = Color.Transparent,
            contentColor = Color(0xFF1DB954)
        ) {
            Tab(
                selected = selectedTab == 0,
                onClick = { selectedTab = 0 },
                text = { Text("Player") },
                icon = { Icon(Icons.Default.PlayArrow, contentDescription = null) }
            )
            Tab(
                selected = selectedTab == 1,
                onClick = { selectedTab = 1 },
                text = { Text("Playlists") },
                icon = { Icon(Icons.Default.List, contentDescription = null) }
            )
            Tab(
                selected = selectedTab == 2,
                onClick = { selectedTab = 2 },
                text = { Text("Search") },
                icon = { Icon(Icons.Default.Search, contentDescription = null) }
            )
        }

        // Tab content
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(8.dp)
        ) {
            when (selectedTab) {
                0 -> PlayerTab(playbackState, viewModel)
                1 -> PlaylistsTab(viewModel)
                2 -> SearchTab(viewModel)
            }
        }
    }
}

@Composable
fun PlayerHeader(viewModel: SpotifyViewModel) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            "Spotify Control Center",
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            color = Color.White
        )
        IconButton(onClick = { /* Settings */ }) {
            Icon(
                Icons.Default.Settings,
                contentDescription = "Settings",
                tint = Color(0xFF1DB954)
            )
        }
    }
}

@Composable
fun PlayerTab(playbackState: PlaybackState?, viewModel: SpotifyViewModel) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        if (playbackState != null && playbackState.item != null) {
            // Album art
            Card(
                modifier = Modifier
                    .size(280.dp)
                    .padding(bottom = 24.dp),
                shape = RoundedCornerShape(20.dp)
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(Color(0xFF1a1a1a)),
                    contentAlignment = Alignment.Center
                ) {
                    Text("♪", fontSize = 80.sp, color = Color(0xFF1DB954))
                }
            }

            // Track info
            Text(
                playbackState.item?.name ?: "Unknown",
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
                color = Color.White,
                maxLines = 1
            )
            Text(
                playbackState.item?.artists?.firstOrNull()?.name ?: "Unknown Artist",
                fontSize = 14.sp,
                color = Color(0xFFB3B3B3)
            )

            Spacer(modifier = Modifier.height(32.dp))

            // Progress bar
            LinearProgressIndicator(
                progress = {
                    (playbackState.progress_ms?.toFloat() ?: 0f) / (playbackState.item?.duration_ms?.toFloat() ?: 1f)
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(4.dp),
                trackColor = Color(0xFF404040),
                color = Color(0xFF1DB954)
            )

            Spacer(modifier = Modifier.height(16.dp))

            // Controls
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = { viewModel.previous() }) {
                    Icon(Icons.Default.SkipPrevious, contentDescription = "Previous", tint = Color.White)
                }
                FloatingActionButton(
                    onClick = { viewModel.togglePlayPause() },
                    modifier = Modifier
                        .size(64.dp)
                        .padding(0.dp),
                    containerColor = Color(0xFF1DB954)
                ) {
                    Icon(
                        if (playbackState.is_playing) Icons.Default.Pause else Icons.Default.PlayArrow,
                        contentDescription = "Play/Pause",
                        modifier = Modifier.size(32.dp)
                    )
                }
                IconButton(onClick = { viewModel.next() }) {
                    Icon(Icons.Default.SkipNext, contentDescription = "Next", tint = Color.White)
                }
            }
        } else {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    "No track playing",
                    color = Color(0xFFB3B3B3),
                    fontSize = 16.sp
                )
            }
        }
    }
}

@Composable
fun PlaylistsTab(viewModel: SpotifyViewModel) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        contentAlignment = Alignment.Center
    ) {
        Text("Playlists feature coming soon", color = Color(0xFFB3B3B3))
    }
}

@Composable
fun SearchTab(viewModel: SpotifyViewModel) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        contentAlignment = Alignment.Center
    ) {
        Text("Search feature coming soon", color = Color(0xFFB3B3B3))
    }
}

@Composable
fun SpotifyControlTheme(content: @Composable () -> Unit) {
    val colorScheme = darkColorScheme(
        primary = Color(0xFF1DB954),
        background = Color(0xFF0F0F0F),
        surface = Color(0xFF1a1a1a)
    )

    MaterialTheme(
        colorScheme = colorScheme,
        content = content
    )
}

// View Model
class SpotifyViewModel : ViewModel() {
    val uiState = mutableStateOf(UIState()).asStateFlow()
    val playbackState = mutableStateOf<PlaybackState?>(null).asStateFlow()

    fun authenticate(clientId: String) {
        // Implement OAuth flow
    }

    fun togglePlayPause() {
        // Toggle playback
    }

    fun next() {
        // Next track
    }

    fun previous() {
        // Previous track
    }
}

// Data classes
data class UIState(
    val isLoading: Boolean = false,
    val isAuthenticated: Boolean = false
)

data class PlaybackState(
    val is_playing: Boolean = false,
    val progress_ms: Int? = null,
    val item: Track? = null
)

data class Track(
    val id: String,
    val name: String,
    val duration_ms: Int,
    val artists: List<Artist> = emptyList()
)

data class Artist(
    val name: String
)

fun <T> MutableState<T>.asStateFlow() = 
    androidx.lifecycle.MutableLiveData(value).asFlow().collect {  }
