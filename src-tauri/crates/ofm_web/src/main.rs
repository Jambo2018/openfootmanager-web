use ofm_app::AppContext;
use ofm_web::{WebConfig, build_router};
use std::sync::Arc;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let config = WebConfig::from_env().map_err(std::io::Error::other)?;
    let context =
        Arc::new(AppContext::initialize(config.data_dir()).map_err(std::io::Error::other)?);
    let router = build_router(context, config.static_dir());
    let listener = tokio::net::TcpListener::bind(config.socket_addr()).await?;

    eprintln!("ofm-web listening on {}", config.socket_addr());
    axum::serve(listener, router)
        .with_graceful_shutdown(shutdown_signal())
        .await?;
    Ok(())
}

async fn shutdown_signal() {
    let ctrl_c = async {
        let _ = tokio::signal::ctrl_c().await;
    };

    #[cfg(unix)]
    let terminate = async {
        if let Ok(mut signal) =
            tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())
        {
            signal.recv().await;
        }
    };

    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! {
        _ = ctrl_c => {},
        _ = terminate => {},
    }
}
