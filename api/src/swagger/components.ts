// api/src/swagger/components.ts
// Schemas et security schemes réutilisables dans toute la spec

/**
 * Ce fichier centralise les définitions de composants pour éviter les redondances dans les différentes routes. 
 * Les références à ces composants sont utilisées dans les fichiers de chemins (paths) 
 * pour assurer la cohérence des réponses et des schémas à travers l'API.
*/
export const components = {
  securitySchemes: {
    BearerAuth: {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'UUID',
      description: 'Token obtenu via POST /auth/register ou POST /auth/login',
    },
  },
  schemas: {
    Error: {
      type: 'object',
      properties: {
        error: { type: 'string', example: "Message d'erreur explicite" },
      },
    },
    AgentStat: {
      type: 'object',
      properties: {
        agent_name:        { type: 'string', example: 'Jett' },
        total_utilization: { type: 'number', example: 18.5 },
        map_utilizations:  { type: 'string', nullable: true },
      },
    },
    MapStat: {
      type: 'object',
      properties: {
        map_name:            { type: 'string', example: 'Ascent' },
        times_played:        { type: 'integer', example: 120 },
        attack_win_percent:  { type: 'string', nullable: true, example: '52%' },
        defense_win_percent: { type: 'string', nullable: true, example: '48%' },
      },
    },
    PlayerStat: {
      type: 'object',
      properties: {
        player_id:   { type: 'integer', example: 1 },
        player:      { type: 'string', example: 'TenZ' },
        player_name: { type: 'string', nullable: true, example: 'Tyson Ngo' },
        team:        { type: 'string', nullable: true, example: 'Sentinels' },
        agents:      { type: 'string', nullable: true, example: 'Jett,Reyna' },
        rounds:      { type: 'integer', example: 500 },
        rating:      { type: 'number', nullable: true, example: 1.25 },
        acs:         { type: 'number', nullable: true, example: 270.5 },
        kd_ratio:    { type: 'number', nullable: true, example: 1.35 },
        kast:        { type: 'string', nullable: true, example: '75%' },
        adr:         { type: 'number', nullable: true, example: 155.0 },
        hs_percent:  { type: 'string', nullable: true, example: '28%' },
      },
    },
    EventInfo: {
      type: 'object',
      properties: {
        event_id:   { type: 'integer', example: 1 },
        title:      { type: 'string', example: 'Valorant Champions 2024' },
        subtitle:   { type: 'string', nullable: true },
        dates:      { type: 'string', nullable: true },
        prize_pool: { type: 'string', nullable: true },
        location:   { type: 'string', nullable: true },
        url:        { type: 'string', nullable: true },
      },
    },
    Match: {
      type: 'object',
      properties: {
        match_id:     { type: 'integer', example: 378662 },
        team1:        { type: 'string', example: 'Sentinels' },
        team2:        { type: 'string', example: 'Gen.G' },
        score1:       { type: 'integer', example: 2 },
        score2:       { type: 'integer', example: 0 },
        score:        { type: 'string', nullable: true, example: '2-0' },
        winner:       { type: 'string', nullable: true, example: 'Sentinels' },
        status:       { type: 'string', nullable: true, example: 'Completed' },
        stage:        { type: 'string', nullable: true, example: 'Group Stage' },
        event_id:     { type: 'integer', example: 1 },
        date_matches: { type: 'string', nullable: true },
      },
    },
  },
}
