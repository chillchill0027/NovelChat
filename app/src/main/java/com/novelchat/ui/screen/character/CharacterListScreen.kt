package com.novelchat.ui.screen.character

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.novelchat.data.model.CharacterCard
import com.novelchat.ui.theme.AmberPrimary
import com.novelchat.ui.theme.BarPositive
import com.novelchat.ui.theme.CenteredAdaptiveBox
import com.novelchat.ui.theme.CvRed
import com.novelchat.ui.theme.CvYellow
import com.novelchat.ui.theme.EditorialAvatar
import com.novelchat.ui.theme.Hairline
import com.novelchat.ui.theme.InkMuted
import com.novelchat.ui.theme.InkPrimary
import com.novelchat.ui.theme.InkSecondary
import com.novelchat.ui.theme.ObsidianCanvas
import com.novelchat.ui.theme.OnSageContainer
import com.novelchat.ui.theme.SageContainer
import com.novelchat.ui.theme.SageTertiary
import com.novelchat.ui.theme.SectionOverline
import com.novelchat.ui.theme.SegmentedPillOption
import com.novelchat.ui.theme.SegmentedPillTrack
import com.novelchat.ui.theme.SurfaceBase
import com.novelchat.ui.theme.SurfaceHigh
import com.novelchat.ui.theme.SurfaceLow
import com.novelchat.ui.theme.TonalBadge
import com.novelchat.ui.theme.novelTextFieldColors
import com.novelchat.ui.theme.rememberAdaptiveSpec
import com.novelchat.ui.viewmodel.CharacterViewModel
import com.novelchat.ui.viewmodel.NpcCardPolicy

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CharacterListScreen(
    characterId: Long,
    onBack: () -> Unit,
    onCharacterClick: (CharacterCard) -> Unit,
    viewModel: CharacterViewModel
) {
    LaunchedEffect(characterId) {
        viewModel.loadCharacters(characterId)
    }

    val state by viewModel.uiState.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }
    val adaptive = rememberAdaptiveSpec()
    var searchQuery by remember { mutableStateOf("") }
    var activeOnly by remember { mutableStateOf(false) }
    LaunchedEffect(state.errorMessage) {
        state.errorMessage?.let { message ->
            snackbarHostState.showSnackbar(message)
            viewModel.clearError()
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "角色列表",
                        color = InkPrimary,
                        fontSize = 20.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Default.ArrowBack, "返回", tint = InkSecondary)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = ObsidianCanvas)
            )
        },
        snackbarHost = { SnackbarHost(snackbarHostState) },
        containerColor = ObsidianCanvas
    ) { padding ->
        CenteredAdaptiveBox(
            maxWidth = adaptive.contentMaxWidth,
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            val trimmed = searchQuery.trim().lowercase()
            val matchesCard: (CharacterCard) -> Boolean = { card ->
                trimmed.isEmpty() ||
                    card.name.lowercase().contains(trimmed) ||
                    card.occupation.lowercase().contains(trimmed) ||
                    card.race.lowercase().contains(trimmed) ||
                    card.personality.lowercase().contains(trimmed) ||
                    card.background.lowercase().contains(trimmed) ||
                    card.appearance.lowercase().contains(trimmed)
            }
            val filteredActive = state.activeCharacters.filter(matchesCard)
            val filteredPool = if (activeOnly) emptyList() else state.poolCharacters.filter(matchesCard)
            val totalCount = state.activeCharacters.size + state.poolCharacters.size
            val columns = adaptive.cardGridColumns

            Column(modifier = Modifier.fillMaxSize()) {
                if (totalCount > 0) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = adaptive.horizontalPadding)
                            .padding(top = 4.dp, bottom = 6.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedTextField(
                            value = searchQuery,
                            onValueChange = { searchQuery = it },
                            modifier = Modifier.fillMaxWidth(),
                            placeholder = { Text("搜索角色姓名、身份或背景...", fontSize = 14.sp) },
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Default.Search,
                                    contentDescription = null,
                                    tint = InkMuted,
                                    modifier = Modifier.size(19.dp)
                                )
                            },
                            trailingIcon = if (searchQuery.isNotBlank()) {
                                {
                                    IconButton(onClick = { searchQuery = "" }) {
                                        Icon(
                                            imageVector = Icons.Default.Close,
                                            contentDescription = "清空搜索",
                                            tint = InkMuted,
                                            modifier = Modifier.size(18.dp)
                                        )
                                    }
                                }
                            } else null,
                            singleLine = true,
                            shape = CircleShape,
                            colors = novelTextFieldColors(containerColor = SurfaceLow)
                        )
                        if (state.poolCharacters.isNotEmpty()) {
                            SegmentedPillTrack {
                                SegmentedPillOption(
                                    label = "全部 ($totalCount)",
                                    selected = !activeOnly,
                                    onClick = { activeOnly = false },
                                    modifier = Modifier.weight(1f)
                                )
                                SegmentedPillOption(
                                    label = "在场角色 (${state.activeCharacters.size})",
                                    selected = activeOnly,
                                    onClick = { activeOnly = true },
                                    modifier = Modifier.weight(1f)
                                )
                            }
                        }
                    }
                }

                LazyColumn(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = adaptive.horizontalPadding),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    contentPadding = PaddingValues(top = 6.dp, bottom = 36.dp)
                ) {
                    if (filteredActive.isNotEmpty()) {
                        item {
                            SectionOverline(
                                title = "活跃角色",
                                modifier = Modifier.padding(top = 4.dp, bottom = 2.dp),
                                trailing = {
                                    TonalBadge(
                                        text = "${filteredActive.size} 位",
                                        containerColor = SurfaceLow,
                                        contentColor = InkMuted
                                    )
                                }
                            )
                        }
                        if (columns > 1) {
                            val rows = filteredActive.chunked(columns)
                            itemsIndexed(
                                items = rows,
                                key = { rowIdx, row -> "active-row-$rowIdx-${row.firstOrNull()?.name.orEmpty()}" }
                            ) { _, rowItems ->
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    rowItems.forEach { card ->
                                        Box(modifier = Modifier.weight(1f)) {
                                            CharacterCardItem(
                                                card = card,
                                                playerName = state.playerName,
                                                onClick = { onCharacterClick(card) }
                                            )
                                        }
                                    }
                                    repeat(columns - rowItems.size) {
                                        Spacer(modifier = Modifier.weight(1f))
                                    }
                                }
                            }
                        } else {
                            itemsIndexed(
                                items = filteredActive,
                                key = { index, card -> "active-${card.id.ifBlank { card.name }}-$index" }
                            ) { _, card ->
                                CharacterCardItem(
                                    card = card,
                                    playerName = state.playerName,
                                    onClick = { onCharacterClick(card) }
                                )
                            }
                        }
                    }

                    if (filteredPool.isNotEmpty()) {
                        item {
                            SectionOverline(
                                title = "待机角色",
                                modifier = Modifier.padding(top = 12.dp, bottom = 2.dp),
                                trailing = {
                                    TonalBadge(
                                        text = "${filteredPool.size} 位",
                                        containerColor = SurfaceLow,
                                        contentColor = InkMuted
                                    )
                                }
                            )
                        }
                        if (columns > 1) {
                            val rows = filteredPool.chunked(columns)
                            itemsIndexed(
                                items = rows,
                                key = { rowIdx, row -> "pool-row-$rowIdx-${row.firstOrNull()?.name.orEmpty()}" }
                            ) { _, rowItems ->
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    rowItems.forEach { card ->
                                        Box(modifier = Modifier.weight(1f)) {
                                            CharacterCardItem(
                                                card = card,
                                                playerName = state.playerName,
                                                onClick = { onCharacterClick(card) },
                                                dimmed = true
                                            )
                                        }
                                    }
                                    repeat(columns - rowItems.size) {
                                        Spacer(modifier = Modifier.weight(1f))
                                    }
                                }
                            }
                        } else {
                            itemsIndexed(
                                items = filteredPool,
                                key = { index, card -> "pool-${card.id.ifBlank { card.name }}-$index" }
                            ) { _, card ->
                                CharacterCardItem(
                                    card = card,
                                    playerName = state.playerName,
                                    onClick = { onCharacterClick(card) },
                                    dimmed = true
                                )
                            }
                        }
                    }

                    if (state.isLoading) {
                        item {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(40.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                CircularProgressIndicator(color = AmberPrimary, strokeWidth = 2.5.dp)
                            }
                        }
                    } else if (filteredActive.isEmpty() && filteredPool.isEmpty()) {
                        item {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(40.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = if (searchQuery.isNotBlank()) "未找到匹配“$searchQuery”的角色" else "暂无已出场角色",
                                    color = InkSecondary,
                                    fontSize = 14.sp
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CharacterCardItem(
    card: CharacterCard,
    playerName: String,
    onClick: () -> Unit,
    dimmed: Boolean = false
) {
    val relationship = NpcCardPolicy.relationshipSnapshot(card, playerName)
    val identity = listOf(card.occupation, card.race.takeIf { it != "人类" })
        .filterNotNull()
        .filter { it.isNotBlank() }
        .joinToString(" · ")
        .ifBlank { "身份未知" }
    val favorText = if (relationship.favor >= 0) "+${relationship.favor}" else relationship.favor.toString()

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(20.dp),
        color = if (dimmed) SurfaceLow else SurfaceBase,
        border = BorderStroke(1.dp, Hairline.copy(alpha = 0.55f))
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            EditorialAvatar(
                name = card.name,
                size = 46.dp,
                shape = RoundedCornerShape(14.dp),
                dimmed = dimmed
            )
            Spacer(Modifier.width(14.dp))
            Column(modifier = Modifier.weight(1f)) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = card.name,
                        color = if (dimmed) InkSecondary else InkPrimary,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 16.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    TonalBadge(
                        text = if (dimmed) "待机" else relationship.stage,
                        containerColor = if (dimmed) SurfaceHigh else SageContainer,
                        contentColor = if (dimmed) InkMuted else OnSageContainer
                    )
                }
                Spacer(Modifier.height(3.dp))
                Text(
                    text = identity,
                    color = InkSecondary,
                    fontSize = 12.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    TonalBadge(
                        text = "好感 $favorText",
                        containerColor = SurfaceHigh,
                        contentColor = if (dimmed) InkMuted else when {
                            relationship.favor >= 40 -> SageTertiary
                            relationship.favor <= -20 -> CvRed
                            else -> BarPositive
                        }
                    )
                    TonalBadge(
                        text = relationship.trust?.let { "信任 $it" } ?: "信任 --",
                        containerColor = SurfaceHigh,
                        contentColor = if (dimmed) InkMuted else when {
                            relationship.trust == null -> InkMuted
                            relationship.trust >= 70 -> SageTertiary
                            relationship.trust >= 35 -> BarPositive
                            else -> CvYellow
                        }
                    )
                }
            }
            Spacer(Modifier.width(4.dp))
            Icon(
                imageVector = Icons.Default.ChevronRight,
                contentDescription = null,
                tint = InkMuted,
                modifier = Modifier.size(18.dp)
            )
        }
    }
}
