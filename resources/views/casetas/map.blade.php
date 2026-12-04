@extends('layouts.admin')
@section('header')<h1>Mapa de casetas <small>{{ $legacyMode ? 'Documentos históricos' : 'Licencias y seguimiento' }}</small></h1>@endsection
@section('content')
@include('casetas.assets')
<div class="card"><div class="card-header field-actions"><a class="btn btn-outline-primary" href="{{ route('casetas.index') }}">Ver listado</a>@if(!$legacyMode)@can('field-work')<a class="btn btn-primary" href="{{ route('casetas.create') }}">Registrar caseta</a>@endcan @endif</div>
<div class="card-body" data-caseta-map-panel data-historical-only="{{ $legacyMode ? '1' : '0' }}" data-shop-icon="{{ asset('img/caseta-historica.svg') }}" data-points-url="{{ route('casetas.points') }}">
@if($legacyMode)
<p>Se muestran documentos históricos de certificados y notificaciones. No representan casetas únicas ni acreditan licencia o secuencia de avisos.</p>
<form method="GET" class="field-filters" data-map-filters><label>Buscar documento<input class="form-control" name="q" value="{{ request('q') }}" maxlength="100"></label><button class="btn btn-primary">Buscar</button></form>
@else
@include('casetas.filters')
<div class="map-legend" aria-label="Leyenda"><span class="state-badge state-white">Licencia vigente</span><span class="state-badge state-red">Sin licencia / no vigente / pendiente de retiro</span><span class="state-badge state-yellow">1.er aviso</span><span class="state-badge state-blue">2.º aviso</span><span class="state-badge state-green">3.er aviso</span><span class="state-badge state-red">48 h después del 3.º</span><span class="state-badge state-neutral">Por verificar / sin avisos activos</span><span>X: declara no tener licencia</span></div>
@endif
<p class="field-result-summary" data-map-status role="status" aria-live="polite">Cargando mapa…</p>
<section class="caseta-map-frame" data-map-frame aria-label="Vista del mapa">
<div class="field-actions">
    <button type="button" class="btn btn-outline-primary" data-fullscreen>Pantalla completa</button>
    <button type="button" class="btn btn-primary" data-save-map>Guardar captura</button>
</div>
<p role="status" data-export-status></p>
<div class="control-map" data-caseta-map aria-label="Mapa interactivo de casetas"></div>
</section>
<p class="text-muted mt-2">@if(!$legacyMode)El cuerpo del marcador indica la licencia; el distintivo interior indica el aviso. Abra la caseta para consultar su resumen. @endif Cada icono de caseta roja señala un documento histórico cuya ubicación y licencia requieren revisión.</p>
</div></div>
@endsection
